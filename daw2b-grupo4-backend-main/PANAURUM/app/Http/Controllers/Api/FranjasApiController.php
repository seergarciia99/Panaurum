<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\FranjaRequest;
use App\Http\Requests\FranjaUpdateRequest;
use App\Http\Resources\FranjaResource;
use App\Models\Campeonato;
use App\Models\Franja;
use App\Models\Tanda;
use DateTime;
use Exception;
use Illuminate\Http\Request;

class FranjasApiController extends Controller
{


    public function actualizarFranjaYTanda(Request $request)
    {

        $resultados = [];

        foreach ($request->all() as $datos) {

            $franja = Franja::findOrFail($datos['franja_id']);
            $franja->update([
                'tanda_id' => $datos['tanda_id']
            ]);

            $tanda = Tanda::findOrFail($datos['tanda_id']);
            $tanda->update([
                'patrocinador_id' => $datos['patrocinador_id'],

            ]);

            $resultados[] = [
                'franja_id' => $franja->id,
                'tanda_id' => $tanda->id
            ];
        }
        return response()->json([
            'message' => 'Actualizaciones completadas con éxito',
            'resultados' => $resultados
        ]);
    }

    public function eliminarTandasYPatrocinadores(Campeonato $campeonato)
    {
        try {
            $franjas = $campeonato->franjas;
            foreach ($franjas as $franja) {
                try {
                   if($franja->tanda){
                    $franja->tanda->update(['patrocinador_id' => null]);
                   }
                    $franja->update(['tanda_id' => null]);
                } catch (Exception $e) {
                    return response()->json(['message' => "Error al eliminar franja $franja->id, tanda $franja->tanda_id"]);
                }
            }
            return response()->json(['message' => 'Horario eliminado con éxito']);
        } catch (Exception $e) {
            return response()->json(['message' => 'Error al eliminar tandas']);
        }
    }

    /**
     * Display a listing of the resource.
     */
    public function index(Campeonato $campeonato)
    {
        $franjas = $campeonato->franjas;
        return FranjaResource::collection($franjas);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(FranjaRequest $request)
    {
        try {
            return  Franja::create($request->all());
        } catch (Exception $e) {
            return response()->json([
                'message' => 'Error al crear la tanda',
                'error' => $e->getMessage(),
            ], 500);
        }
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
    public function update(FranjaUpdateRequest $request, string $id)
    {
        $franja = Franja::find($id);
        $franja->update($request->all());
        return response()->json($franja, 201);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        //
    }

    public function getFranjas($campeonato_id)
    {

        $campeonato = Campeonato::find($campeonato_id);

        if (!$campeonato) {
            return response()->json(['message' => 'Campeonato no encontrado'], 404);
        }


        $franjas = $campeonato->franjas;


        if ($franjas->isEmpty()) {
            return response()->json(['message' => 'No se encontraron franjas para este campeonato'], 404);
        }


        return response()->json($franjas, 200);
    }
}
