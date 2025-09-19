<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\CampeonatoRequest;
use App\Http\Requests\UpdateCampeonatoRequest;
use App\Http\Resources\CampeonatoResource;
use App\Http\Resources\PrimeraRondaResource;
use App\Models\Campeonato;
use App\Models\Categoria;
use App\Models\Competicion;
use App\Models\Grupo;
use App\Models\Franja;
use App\Models\Inscripcion;
use App\Models\Ronda;
use App\Models\Ronda_competicion;
use App\Models\Tanda;
use Exception;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Response;


class CampeonatoApiController extends Controller
{

    protected $resultadoApiController;
    protected $franjasApiController;          //para poder usar métodos que están en ResultadoApiController

    public function __construct(ResultadoApiController $resultadoApiController, FranjasApiController $franjasApiController)
    {
        $this->resultadoApiController = $resultadoApiController;
        $this->franjasApiController = $franjasApiController;
        
    }


    public function index()
    {
        /*    $relaciones=['competiciones.categoria'];
        $campeonatos=Campeonato::with($relaciones)->get(); */
        $campeonatos = Campeonato::all();
        return CampeonatoResource::collection($campeonatos);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(CampeonatoRequest $request)
    {
        // Campeonato::where('activo', true)->update(['activo' => false]);

        try {

            $campeonato = Campeonato::create($request->all());
            if ($request->hasFile('logo')) {
                $campeonato->logo = $request->logo->store('', 'logo');
            }
            $this->generarFranjas($campeonato->id);
            return response()->json($campeonato, 201);
        } catch (Exception $e) {
            return response()->json([
                'message' => 'Error al crear el campeonato',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Display the specified resource.
     */
    public function show(Campeonato $campeonato)
    {
        //$campeonato->load(['competiciones.categoria']);
        return new CampeonatoResource($campeonato);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(UpdateCampeonatoRequest $request, Campeonato $campeonato)
    {
        $campeonato->update($request->all());

        if ($request->fecha_inicio || $request->fecha_fin || $request->duracion_heat_minutos) {
            $campeonato->franjas()->delete();
            $this->generarFranjas($campeonato->id);
        }
        if ($request->cajones) {
            $this->franjasApiController->eliminarTandasYPatrocinadores($campeonato);
            $competiciones = $campeonato->competiciones;
            foreach ($competiciones as $competicion) {
                if ($competicion->inscripciones) {
                    $numGrupos = count($competicion->inscripciones);
                    $rondas_competiciones = $competicion->rondas_competiciones;
                    foreach ($rondas_competiciones as $ronda_competicion) {
                        $ronda_competicion->tandas()->delete();
                        $this->crearTandas($campeonato, $ronda_competicion, $numGrupos);
                    }
                }
            }
        }

        return new CampeonatoResource($campeonato);
    }

    /**
     * Remove the specified resource from storage.
     */

    public function destroy(string $id)
    {
        try {

            $campeonato = Campeonato::findOrFail($id);

            $campeonato->franjas()->delete();

            $campeonato->competiciones()->delete();

            $campeonato->competiciones->each(function ($competicion) {
                $competicion->inscripciones()->delete();
                $competicion->rondasCompeticiones()->each(function ($ronda) {

                    $ronda->tandas()->delete();
                });

                $competicion->rondasCompeticiones()->delete();
            });

            $campeonato->delete();


            return response()->json(['message' => 'Campeonato y todas sus relaciones eliminadas correctamente'], 200);
        } catch (\Exception $e) {

            return response()->json(['error' => 'No se pudo eliminar el campeonato o las relaciones'], 400);
        }
    }


    /*  public function crearCompeticiones(Campeonato $campeonato)
    {
        $categorias = Categoria::all();
        foreach ($categorias as $categoria) {
            $nombreCategoria = $categoria->nombre;
            Competicion::create([
                'campeonato_id' => $campeonato->id,
                'categoria_id' => $categoria->id,
                'doble_heat' => 0,
                'maximo_participantes' => (
                    $nombreCategoria == 'proficient-men'
                    || $nombreCategoria == 'proficient-women'
                    || $nombreCategoria == 'junior u-16'
                    || $nombreCategoria == 'juniors u12')
                    ? null
                    : 240
            ]);
        }
        return response()->json(['message' => 'Competiciones creadas con éxito']);
    } */

    public function crearTandas(Campeonato $campeonato, Ronda_competicion $ronda_competicion, $numParticipantes)
    {
        $primeraRonda = $this->getPrimeraRonda($numParticipantes, $campeonato);
        if ($primeraRonda != null && $ronda_competicion->ronda_id == $primeraRonda->id) {    // si es la primera ronda
            $numParticipantesPorTanda = $this->getNumParticipanatesPorTandaPrimeraRonda($numParticipantes, $campeonato);
            $numTandas = $this->getNumeroTandasPrimeraRonda($numParticipantes, $campeonato);
        } else {
            $numParticipantesPorRonda = $this->getNumeroParticipantesPorRondaRestoRondas($campeonato, $ronda_competicion->orden);
            $numTandas = $this->getNumeroTandasRestoRondas($campeonato, $numParticipantesPorRonda);
            $numParticipantesPorTanda = ["personas_tanda" => $campeonato->cajones, "resto" => 0];
        }

        $ronda_id = $ronda_competicion->id;

        $resto = $numParticipantesPorTanda['resto'];

        for ($i = 0; $i < $numTandas; $i++) {
            if ($resto == 0 || $i >= $resto) {          //se reparten los competidores sobrantes entre las primeras tandas
                $numCompetidores = $numParticipantesPorTanda['personas_tanda'];
            } else {
                $numCompetidores = $numParticipantesPorTanda['personas_tanda'] + 1;
            }
            //si tiene doble heat:
            if ($primeraRonda != null && $ronda_competicion->ronda_id == $primeraRonda->id && $ronda_competicion->doble_heat) {
                for ($k = 0; $k < 2; $k++) {          // 2 : subheat A o B
                    Tanda::create([
                        'ronda_id' => $ronda_id,
                        'subheat' => $k == 0 ? 'A' : 'B',
                        'numero_competidores' => $numCompetidores,
                        'numero_pepitas' => 10,             // TODO cambiar a null
                        'patrocinador_id' => null,
                        'valida' => true,
                        'publicada' => false
                    ]);
                }
                //si no tiene doble heat
            } else {
                Tanda::create([
                    'ronda_id' => $ronda_id,
                    'subheat' => 'A',
                    'numero_competidores' => $numCompetidores,
                    'numero_pepitas' => 10,              // TODO cambiar a null
                    'patrocinador_id' => null,
                    'valida' => true,
                    'publicada' => false
                ]);
            }
        }
        return response()->json(['message' => 'Competición creada con éxito']);
    }


    function getParticipantesPorCategoria($idCompeticion, $idCampeonato)
    {
        $numParticipantes = Grupo::select('grupos.id')
            ->join('inscripciones', 'grupos.id', '=', 'inscripciones.grupo_id')
            ->join('competiciones', 'inscripciones.competicion_id', '=', 'competiciones.id')
            ->where('competiciones.id', '=', $idCompeticion)
            ->where('competiciones.campeonato_id', '=', $idCampeonato)
            ->distinct('grupos.id')
            ->count();
        return $numParticipantes;
    }

    function getPrimeraRonda($numParticipantes, Campeonato $campeonato)
    {
        $numCajones = $campeonato->cajones;
        if ($numParticipantes == 0) {
            return null;
        } else if ($numParticipantes > $numCajones * pow(2, (3 - 1))) {
            return Ronda::where('nombre', 'Clasificación')->first();
        } else if ($numParticipantes > $numCajones * pow(2, (2 - 1))) {
            return Ronda::where('nombre', 'Cuartos de final')->first();
        } else if ($numParticipantes > $numCajones * pow(2, (1 - 1))) {
            return Ronda::where('nombre', 'Semifinales')->first();
        } else {
            return Ronda::where('nombre', 'Final')->first();
        }
    }

    function getNumeroTandasPrimeraRonda($numParticipantes, Campeonato $campeonato)
    {
        $numCajones = $campeonato->cajones;
        return ceil($numParticipantes / $numCajones);
    }

    function getNumParticipanatesPorTandaPrimeraRonda($numParticipantes, Campeonato $campeonato)
    {
        $numCajones = $campeonato->cajones;
        $numTandas = $this->getNumeroTandasPrimeraRonda($numParticipantes, $campeonato);
        if ($numTandas == 0) {
            return ["personas_tanda" => 0, "resto" => 0];
        } else if ($numParticipantes < $numCajones) {
            return ["personas_tanda" => $numParticipantes, "resto" => 0];
        } else if ($numParticipantes % $numTandas == 0) {
            return ["personas_tanda" => $numParticipantes / $numTandas, "resto" => 0];;
        } else {
            $resto = $numParticipantes % $numTandas;
            $personasTanda = floor($numParticipantes / $numTandas);
            return ["personas_tanda" => $personasTanda, "resto" => $resto];
        }
    }

    function getInfoPrimeraRonda(Campeonato $campeonato)
    {
        $categorias = Categoria::all();
        return PrimeraRondaResource::collection($categorias);
    }



    public function generarFranjas($campeonato_id)
    {
        $campeonato = Campeonato::find($campeonato_id);
        if (!$campeonato) {
            return response()->json(['error' => 'Campeonato no encontrado'], 404);
        }

        $fecha_inicio = Carbon::parse($campeonato->fecha_inicio);
        $fecha_fin = Carbon::parse($campeonato->fecha_fin);
        $duracion_heat_minutos = $campeonato->duracion_heat_minutos;


        $hora_inicio = $fecha_inicio->format('H:i:s');
        $hora_fin = $fecha_fin->format('H:i:s');

        $fecha_actual = clone $fecha_inicio->startOfDay();
        $ultimo_dia = clone $fecha_fin->startOfDay();

        while ($fecha_actual <= $ultimo_dia) {

            $inicio_dia = Carbon::parse($fecha_actual->format('Y-m-d') . ' ' . $hora_inicio);
            $fin_dia = Carbon::parse($fecha_actual->format('Y-m-d') . ' ' . $hora_fin);
            $franja_inicio = clone $inicio_dia;

            while ($franja_inicio < $fin_dia) {
                $duracion_efectiva = $duracion_heat_minutos;
                $franja_fin = (clone $franja_inicio)->addMinutes($duracion_heat_minutos);

                if ($franja_fin > $fin_dia) {
                    $duracion_efectiva = $franja_inicio->diffInMinutes($fin_dia);
                    if ($duracion_efectiva <= 0) {
                        break;
                    }
                }

                Franja::create([
                    'campeonato_id' => $campeonato_id,
                    'tanda_id' => null, // Dejar como null, se asignan más tarde
                    'inicio' => $franja_inicio,
                    'duracion_minutos' => $duracion_efectiva,
                ]);

                $franja_inicio->addMinutes($duracion_heat_minutos);
            }

            // Pasar al siguiente día
            $fecha_actual->addDay();
        }

        return response()->json(['message' => 'Franjas generadas exitosamente'], 200);
    }

    public function getCategorias($campeonato_id)
    {

        $campeonato = Campeonato::find($campeonato_id);

        if (!$campeonato) {
            return response()->json(['message' => 'Campeonato no encontrado'], 404);
        }

        $competiciones = $campeonato->competiciones()->with('categoria')->get();

        $categorias = $competiciones->map(function ($competicion) {
            return $competicion->categoria->nombre;
        });


        if ($categorias->isEmpty()) {
            return response()->json(['message' => 'No se encontraron categorías para este campeonato'], 404);
        }


        return response()->json($categorias, 200);
    }

    public function getRondasPorCategoria($numParticipantes, Campeonato $campeonato)
    {
        $rondas = Ronda::all();
        $primeraRonda = $this->getPrimeraRonda($numParticipantes, $campeonato);
        $todasRondas = [];
        if ($primeraRonda != null) {
            $idPrimeraRonda = $primeraRonda->id;
            $numOrden = 1;

            for ($i = count($rondas) - 1; $i >= $idPrimeraRonda - 1; $i--) {

                $todasRondas[] = ['ronda_id' => $rondas[$i]->id, 'orden' => $numOrden];

                $numOrden++;
            }
        }

        return $todasRondas;
    }

    public function crearRondasCompeticiones(Campeonato $campeonato, $numParticipantes, Competicion $competicion)
    {
        $rondasCategoria = $this->getRondasPorCategoria($numParticipantes, $campeonato);
        //$primeraRonda = $this->getPrimeraRonda($numParticipantes, $campeonato);

        if (count($rondasCategoria) > 0) {
            foreach ($rondasCategoria as $ronda) {

                $ronda_competicion = Ronda_competicion::create([
                    'competicion_id' => $competicion->id,
                    'ronda_id' => $ronda['ronda_id'],
                    'orden' => $ronda['orden'],
                    'doble_heat' => $competicion->doble_heat
                ]);
                $this->crearTandas($campeonato, $ronda_competicion, $numParticipantes);


                /* if ($ronda_competicion->ronda_id == $primeraRonda->id) {   // inserta cajones aleatorios a la primera ronda

                    $this->asignarGruposATandas($ronda_competicion);
                } */
            }
        }

        return response()->json(['message' => 'Rondas_competiciones creadas con éxito']);
    }

    public function asignarGruposATandas(Ronda_competicion $ronda_competicion)
    {
        return $this->resultadoApiController->asignarGruposATandas($ronda_competicion);
    }

    public function getNumeroParticipantesPorRondaRestoRondas(Campeonato $campeonato, $orden)
    {
        /*  Final (orden: 1): 30 * 2^(1-1) = 30
        Semifinales (orden: 2): 30 * 2^(2-1) = 60
        Cuartos (orden: 3): 30 * 2^(3-1) = 120 */
        $cajones = $campeonato->cajones;
        return $cajones * pow(2, $orden - 1);
    }

    public function getNumeroTandasRestoRondas(Campeonato $campeonato, $numParticipantes)
    {
        $cajones = $campeonato->cajones;
        return $numParticipantes / $cajones;
    }
    public function crearCompeticion(Request $request, $id_campeonato)
    {
        $campeonato = Campeonato::findOrFail($id_campeonato);
        $datos = $request->all();


        foreach ($datos as $dato) {
            $categoria = Categoria::findOrFail($dato['categoria_id']);
            $nombreCategoria = $categoria->nombre;
            $competicion = Competicion::create([
                'campeonato_id' => $id_campeonato,
                'categoria_id' => $categoria->id,
                'doble_heat' => $dato['doble_heat'],
                'maximo_participantes' => (
                    $nombreCategoria == 'proficient-men'
                    || $nombreCategoria == 'proficient-women'
                    || $nombreCategoria == 'junior u-16'
                    || $nombreCategoria == 'juniors u12')
                    ? null
                    : 240
            ]);
            $this->inscribir($competicion, $dato['num_grupos']);
            $this->crearRondasCompeticiones($campeonato, $dato['num_grupos'], $competicion);
        }
        return response()->json([
            'message' => 'Competiciones creadas con éxito',

        ], 201);
    }
    public function inscribir(Competicion $competicion, $numeroParticipantes)
    {
        $grupos = Grupo::all();
        for ($i = 0; $i < $numeroParticipantes; $i++) {
            Inscripcion::create([
                'competicion_id' => $competicion->id,
                'grupo_id' => $grupos[$i]->id,
                'euros' => null,
                'pagado' => true,
                'punto_venta' => null,
                'observaciones' => null
            ]);
        }
    }

    public function activarCampeonato(Campeonato $campeonato)
    {
        $campeonatos = Campeonato::all();
        $campeonato->update(['activo' => true]);
        foreach ($campeonatos as $c) {
            if ($c->id != $campeonato->id) {
                $c->update(['activo' => false]);
            }
        }

        return response()->json(['message' => 'Campeonato activado']);
    }

    public function getCampeonatoActivo()
    {
        return Campeonato::where('activo', true)->first();
    }

    public function mostrarImagen($filename)
    {
        // Ruta completa de la imagen en /public/assets/
        $path = public_path("assets/{$filename}");

        // Verificar si el archivo existe
        if (!File::exists($path)) {
            return response()->json(['error' => 'Imagen no encontrada'], 404);
        }

        // Obtener el contenido del archivo y el tipo MIME
        $file = File::get($path);
        $type = File::mimeType($path);

        // Devolver la imagen como respuesta
        return Response::make($file, 200)->header("Content-Type", $type);
    }

    public function listarImagenes()
    {
        $path = public_path("assets/");

        if (!File::exists($path)) {
            return response()->json(['error' => 'Directorio no encontrado'], 404);
        }

        // Obtener todos los archivos dentro del directorio
        $files = File::files($path);

        // Extraer solo los nombres de archivo
        $fileNames = array_map(function ($file) {
            return $file->getFilename();
        }, $files);

        return response()->json($fileNames);
    }
}
