<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Campeonato;
use App\Models\Competicion;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use App\Http\Resources\CrearResultadoResource;
use App\Http\Resources\GrupoCollection;
use App\Http\Resources\GrupoResultadoResource;
use App\Http\Resources\ResultadoTandaResource;
use App\Models\Grupo;
use App\Models\Inscripcion;
use App\Models\Penalizacion;
use App\Models\Penalizacion_Resultado;
use App\Models\Progreso;
use App\Models\Resultado;
use App\Models\Ronda;
use App\Models\Ronda_competicion;
use App\Models\Tanda;
use Exception;

class ResultadoApiController extends Controller
{

    public function calcularResultadoPorGrupoYRondaCompeticion(Ronda_competicion $ronda_competicion, Grupo $grupo)
    {
        try {
            $tiempoTotalResultados = 0;        // el tiempo total de los heats (A y B)
            $todasPenalizaciones = [];       // penalizaciones de todas las tandas     Se saca por si hace falta la información del tipo (roja, amarilla)
            if ($ronda_competicion) {
                $sancionPepitaNoEncontrada = $ronda_competicion->competicion->campeonato->penalizacion_pepita_no_encontrada;
                $resultadosGrupo = Resultado::select('resultados.*')
                    ->join('tandas', 'resultados.tanda_id', '=', 'tandas.id')
                    ->where('tandas.ronda_id', $ronda_competicion->id)
                    ->where('resultados.grupo_id', $grupo->id)->get();

                if ($resultadosGrupo->isNotEmpty()) {
                    foreach ($resultadosGrupo as $resultado) {                        // puede tener 1 o 2 resultados dependiendo si tiene doble heat
                        $penalizacionesResultado = Penalizacion_Resultado::where('penalizaciones_resultados.resultado_id', '=', $resultado->id)->get();
                        $tiempoPenalizaciones = 0;
                        if ($penalizacionesResultado->isNotEmpty()) {          // si hay penalizaciones
                            foreach ($penalizacionesResultado as $penalizacion) {
                                $penalizacion = Penalizacion::where('id', $penalizacion->penalizacion_id)->first();
                                if ($penalizacion->tipo == "roja") {
                                    $tiempoPenalizaciones += $penalizacion->tiempo;
                                }
                                $todasPenalizaciones[] = $penalizacionesResultado;
                            }
                        }
                        $tiempo_pulsador = $resultado->tiempo_pulsador;
                        $pepitas = $resultado->tanda->numero_pepitas;
                        $pepitas_encontradas = $resultado->pepitas_encontradas;
                        $tiempo_sancion_pepitas = ($pepitas - $pepitas_encontradas) * $sancionPepitaNoEncontrada;
                        $tiempoTotal = $tiempo_pulsador + $tiempo_sancion_pepitas + $tiempoPenalizaciones;
                        $tiempoTotalResultados += $tiempoTotal;
                    };
                } else {
                    return response()->json(['message' => "Resultados no encontradas para el grupo $grupo->id y ronda_competicion $ronda_competicion->id"], 404);
                };
            } else {
                return response()->json(['message' => 'Id de ronda_competición incorrecto'], 404);
            }
            return ['resultado' => $tiempoTotalResultados, "penalizaciones" => $todasPenalizaciones];
        } catch (\Exception $e) {
            return response()->json(['message' => 'Error en calcular el resultado: ' . $e->getMessage()], 500);
        }
    }

    public function getClasificacionPorRondaCompeticion(Ronda_competicion $ronda_competicion)
    {
        $todosGrupos = [];
        $grupos = Grupo::select('grupos.*')
            ->join('resultados', 'grupos.id', '=', 'resultados.grupo_id')
            ->join('tandas', 'resultados.tanda_id', '=', 'tandas.id')
            ->join('rondas_competiciones', 'tandas.ronda_id', '=', 'rondas_competiciones.id')
            ->where('rondas_competiciones.id', $ronda_competicion->id)->distinct()->get();

        $clasificacion = [];

        if ($grupos->isNotEmpty()) {
            foreach ($grupos as $grupo) {
                $resultado = $this->calcularResultadoPorGrupoYRondaCompeticion($ronda_competicion, $grupo);
                $todosGrupos[] = [
                    'grupo_id' => $grupo->id,
                    'nombre_grupo' => $grupo->nombre,
                    'pais' => $grupo->pais,
                    'region' => $grupo->region,
                    'tiempo_total' => $resultado['resultado'],
                    'tarjetas' => $resultado['penalizaciones']
                ];
            };

            usort($todosGrupos, function ($a, $b) {
                return $a["tiempo_total"] <=> $b["tiempo_total"];
            });


            foreach ($todosGrupos as $index => $grupo) {
                $campeonato = $ronda_competicion->competicion->campeonato;
                $numeroClasificados = $this->getNumeroClasificados($campeonato, $ronda_competicion->orden);
                $clasificacion[] = [
                    'ronda' => $ronda_competicion->ronda->nombre,
                    'puesto' => $index + 1,
                    'grupo_id' => $grupo['grupo_id'],
                    'nombre_grupo' => $grupo['nombre_grupo'],
                    'pais' => $grupo['pais'],
                    'region' => $grupo['region'],
                    'tiempo_total' => $grupo['tiempo_total'],
                    'tarjetas' => $grupo['tarjetas'],
                    'clasificado' => $index + 1 <= $numeroClasificados ? true : false
                ];
            }
        }

        return $clasificacion;
    }

    public function mostrarResultado(Ronda_competicion $ronda_competicion)
    {
        try {
            $clasificacion = $this->getClasificacionPorRondaCompeticion($ronda_competicion);
            return response()->json($clasificacion);
        } catch (Exception $e) {
            return response()->json(['message' => 'Grupos no encontrados para esta ronda_competicion']);
        }
    }

    public function publicarProgreso(Ronda_competicion $ronda_competicion)
    {
        try {
            $progresos = [];
            $resultados = $this->getClasificacionPorRondaCompeticion($ronda_competicion);
            foreach ($resultados as $resultado) {
                if ($resultado['clasificado']) {
                    $progresos[] = [
                        'ronda_id' => $ronda_competicion->id,
                        'grupo_id' => $resultado['grupo_id'],
                        'clasificado' => true
                    ];
                }
            }
            Progreso::insert($progresos);
            return response()->json($progresos);
        } catch (Exception $e) {
            return response()->json(['message' => 'Error al obtener clasificación']);
        }
    }

    public function getNumeroClasificados(Campeonato $campeonato, $orden)
    {
        /*  Final (orden: 1): 30 * 2^(1-1) = 30
        Semifinales (orden: 2): 30 * 2^(2-1) = 60
        Cuartos (orden: 3): 30 * 2^(3-1) = 120 */
        if ($orden == 1) {
            return 1;
        }
        $cajones = $campeonato->cajones;
        return $cajones * pow(2, $orden - 2);
    }



    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        //
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        //
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        //
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        //
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        //
    }

    public function getTandasPorRondaCompeticion(Ronda_competicion $ronda_competicion)
    {
        return Tanda::where('ronda_id', $ronda_competicion->id)->get();
    }

    public function getIdsGruposPorRondaCompeticion(Ronda_competicion $ronda_competicion)
    {
        return Inscripcion::join('competiciones', 'inscripciones.competicion_id', '=', 'competiciones.id')
            ->join('rondas_competiciones', 'competiciones.id', '=', 'rondas_competiciones.competicion_id')
            ->where('rondas_competiciones.id', $ronda_competicion->id)
            ->orderBy('inscripciones.grupo_id')
            ->pluck('inscripciones.grupo_id');      // con pluck obtendremos una coleccion de ids, no colección de objetos Eloquent (select), es más eficiente
    }

    function asignarGruposATandas(Ronda_competicion $ronda_competicion)
    {
        $numParticipantes = count($ronda_competicion->competicion->inscripciones);
        $campeonato = $ronda_competicion->competicion->campeonato;
       $primeraRonda = $this->getPrimeraRonda($numParticipantes, $campeonato);
        $tandas = $this->getTandasPorRondaCompeticion($ronda_competicion);            // 4


       // if ($ronda_competicion->ronda_id == $primeraRonda->id) {
            $idsGrupos = $this->getIdsGruposPorRondaCompeticion($ronda_competicion);    //79

        /* } else {
            $idsGrupos = Progreso::where('ronda_id', $ronda_competicion->id)
                ->pluck('grupo_id');
        } */
        $cajonesDisponibles = $ronda_competicion->competicion->campeonato->cajones;                  // 40

        $resultados = [];
        $contadorGrupos = 0;
        foreach ($tandas as $tanda) {
            if ($tanda->subheat == "A") {       // saltamos los B porque los asignarémos dentro del código
                $numCompetidores = $tanda->numero_competidores;   // es la cantidad de grupos que asignamos a cada tanda

                $numCompetidores = $tanda->numero_competidores;   // es la cantidad de grupos que asignamos a cada tanda                                                                                            // 27
                $cajonesSeleccionadosA = [];           //para controlar que no se repiten los cajones del subheat A
                $cajonesSeleccionadosB = [];           //y del subheat B
                for ($i = 0; $i < $numCompetidores; $i++) {
                    do {
                        $cajonAleatorioA = random_int(1, $cajonesDisponibles);
                    } while (
                        in_array($cajonAleatorioA, $cajonesSeleccionadosA)
                    );

                    $cajonesSeleccionadosA[] = $cajonAleatorioA;
                    if ($ronda_competicion->doble_heat) {
                        do {
                            $cajonAleatorioB = random_int(1, $cajonesDisponibles);
                        } while (
                            in_array($cajonAleatorioB, $cajonesSeleccionadosB)
                            || $cajonAleatorioA == $cajonAleatorioB
                        );
                        $cajonesSeleccionadosB[] = $cajonAleatorioB;
                        for ($j = 1; $j <= 2; $j++) {            // $j=1 asigna el subheat A al grupo, $j=2 asigna subheat B al mismo grupo
                            $resultados[] = [
                                'tanda_id' => $j == 1 ? $tanda->id : $tanda->id + 1,        // id - es del subheat A, id+1 es de subheat B porque van correlativos
                                'numero_cajon' => $j == 1 ? $cajonAleatorioA : $cajonAleatorioB,
                                'grupo_id' => $idsGrupos[$contadorGrupos],
                                'tiempo_pulsador' => null,
                                'pepitas_encontradas' => null,
                                'valido' => true,
                                'observaciones' => null
                            ];
                        }
                    } else {
                        $resultados[] = [
                            'tanda_id' => $tanda->id,
                            'numero_cajon' => $cajonAleatorioA,
                            'grupo_id' => $idsGrupos[$contadorGrupos],
                            'tiempo_pulsador' => null,
                            'pepitas_encontradas' => null,
                            'valido' => true,
                            'observaciones' => null
                        ];
                    }

                    $contadorGrupos++;
                }
            }
        }
        Resultado::insert($resultados);

        $resultados = Resultado::select('resultados.*')
            ->join('tandas', 'resultados.tanda_id', '=', 'tandas.id')
            ->join('grupos', 'resultados.grupo_id', '=', 'grupos.id')
            ->where('tandas.ronda_id', $ronda_competicion->id)
            ->get();

       // return response()->json(['message' => 'resultados creados con éxito']);
        return ResultadoTandaResource::collection($resultados);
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

    public function numeroCajonRepetido(array $resultados, $grupoId, $numCajon)
    {
        foreach ($resultados as $resultado) {
            if ($resultado['grupo_id'] == $grupoId) {
                return $resultado['numero_cajon'] == $numCajon;
            }
        }
        return false;
    }

    public function getIdTandaPorGrupoYRonda(Grupo $grupo, Ronda_competicion $ronda_competicion)
    {
        return Resultado::join('tandas', 'resultados.tanda_id', '=', 'tandas.id')
            ->join('rondas_competiciones', 'tandas.ronda_id', '=', 'rondas_competiciones.id')
            ->where('resultados.grupo_id', $grupo->id)
            ->where('rondas_competiciones.id', $ronda_competicion->id)
            ->select('resultados.grupo_id')
            ->value('grupo_id');
    }

    public function getResultadosPorTandaYRondaCompeticion(Tanda $tanda, Ronda_competicion $ronda_competicion)
    {
        $resultados = Resultado::select('resultados.*')
            ->join('tandas', 'resultados.tanda_id', '=', 'tandas.id')
            ->join('grupos', 'resultados.grupo_id', '=', 'grupos.id')
            ->where('tandas.ronda_id', $ronda_competicion->id)
            ->where('resultados.tanda_id', $tanda->id)
            ->get();
        return ResultadoTandaResource::collection($resultados);
    }

    public function insertarResultados(Request $request)   // en el body se envia array con los ids de los resultados
    {
        $idsResultados = $request->idsResultados;

        $resultados = Resultado::whereIn('id', $idsResultados)->get();
        foreach ($idsResultados as $id) {
            $resultado = Resultado::find($id);
            $pepitas = $resultado->tanda->numero_pepitas;
            $resultado->update([
                'tiempo_pulsador' => random_int(0, 900),
                'pepitas_encontradas' => random_int(0, $pepitas)
            ]);
        }
        $resultados = Resultado::whereIn('id', $idsResultados)->get();
        return ResultadoTandaResource::collection($resultados);
    }

    public function insertarPenalizaciones(Request $request)
    {
        $penalizacionesNuevas = $request->all();      //penalizaciones recibidas en el body
        foreach ($penalizacionesNuevas as $penalizacionNueva) {
            $idResultado = $penalizacionNueva['id_resultado'];
            $resultado = Resultado::find($idResultado)->first();
            $penalizaciones = $penalizacionNueva['penalizaciones'];
            $penalizacionesAmarillasGrupo = Penalizacion_Resultado::select('penalizaciones_resultados.*')  // penalizaciones que ya tiene asignadas el grupo
                ->join('resultados', 'penalizaciones_resultados.resultado_id', '=', 'resultados.id')
                ->where('resultados.grupo_id', $resultado->grupo->id)
                ->where('penalizaciones_resultados.tipo', '=', "amarilla")
                ->get();
            foreach ($penalizaciones as $p) {      //penalizaciones nuevas, todavía no asignadas
                $penalizacion = Penalizacion::find($p['id_penalizacion'])->first();
                if ($penalizacion->warning) {   // si puede ser amarilla, hay que mirar si ya tiene alguna asignada de este tipo
                    if (count($penalizacionesAmarillasGrupo) > 0) {    // si el grupo ya tiene asignada alguna amarilla
                        foreach ($penalizacionesAmarillasGrupo as $pag) {
                            if ($pag->penalizacion->id == $p['id_penalizacion']) {  //si son del mismo tipo
                                $numRojas = floor(($p['cantidad'] + 1) / 2);   // se calcula la cantidad de rojas
                                for ($i = 0; $i < $numRojas; $i++) {    // se inserta esta cantidad de rojas
                                    try {
                                        Penalizacion_Resultado::create([
                                            'penalizacion_id' => $p['id_penalizacion'],
                                            'resultado_id' => $idResultado,
                                            'tipo' => "roja",
                                            'observaciones' => $p['observaciones'] ?? null
                                        ]);
                                    } catch (Exception $e) {
                                        return response()->json(['message' => '1']);
                                    }
                                }
                                if (($p['cantidad'] + 1) % 2 != 0) {    // si hay resto, hay que asignar una amarilla
                                    try {
                                        Penalizacion_Resultado::create([
                                            'penalizacion_id' => $p['id_penalizacion'],
                                            'resultado_id' => $idResultado,
                                            'tipo' => "amarilla",
                                            'observaciones' => $p['observaciones'] ?? null
                                        ]);
                                    } catch (Exception $e) {
                                        return response()->json(['message' => '2']);
                                    }
                                }
                            }
                        }
                    } else { // si el grupo no tiene ninguna amarilla anterior
                        $numRojas = floor($p['cantidad'] / 2);   // se calcula la cantidad de rojas
                        for ($i = 0; $i < $numRojas; $i++) {    // se inserta esta cantidad de rojas
                            try {
                                Penalizacion_Resultado::create([
                                    'penalizacion_id' => $p['id_penalizacion'],
                                    'resultado_id' => $idResultado,
                                    'tipo' => "roja",
                                    'observaciones' => $p['observaciones'] ?? null
                                ]);
                            } catch (Exception $e) {
                                return response()->json(['message' => '3']);
                            }
                        }
                        if ($p['cantidad'] % 2 != 0) {    // si hay resto, hay que asignar una amarilla
                            try {
                                Penalizacion_Resultado::create([
                                    'penalizacion_id' => $p['id_penalizacion'],
                                    'resultado_id' => $idResultado,
                                    'tipo' => "amarilla",
                                    'observaciones' => $p['observacione'] ?? null
                                ]);
                            } catch (Exception $e) {
                                return response()->json(['message' => '4']);
                            }
                        }
                    }
                } else {                              //si es roja, se asigna directamente
                    for ($i = 0; $i < $p['cantidad']; $i++) {           //se inserta tantas veces como vienen en la cantidad
                        try {
                            Penalizacion_Resultado::create([
                                'penalizacion_id' => $p['id_penalizacio'],
                                'resultado_id' => $idResultado,
                                'tipo' => "roja",
                                'observaciones' => $p['observaciones'] ?? null  // si no hay observaciones, asignara null
                            ]);
                        } catch (Exception $e) {
                            return response()->json(['message' => '5']);
                        }
                    }
                }
            }
        }
        return response()->json(['message' => 'Penalizaciones insertadas con éxito']);
    }
}
