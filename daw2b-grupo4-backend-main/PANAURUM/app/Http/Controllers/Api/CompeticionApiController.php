<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\CompeticionRequest;
use App\Http\Resources\CompeticionResource;
use App\Models\Campeonato;
use App\Models\Categoria;
use App\Models\Competicion;
use App\Models\Grupo;
use App\Models\Inscripcion;
use App\Models\Ronda_competicion;
use Illuminate\Http\Request;

class CompeticionApiController extends Controller
{

    public function getCompeticionesPorCampeonato($campeonato_id)
    {

        $campeonato = Campeonato::findOrFail($campeonato_id);

        $competiciones = $campeonato->competiciones()->with('categoria')->get();


        $competicionesConCategoria = $competiciones->map(function ($competicion) {
            return [
                'competicion_id' => $competicion->id,
                'nombre_categoria' => $competicion->categoria->nombre,
            ];
        });

        // Responder con la información
        return response()->json([
            'campeonato' => $campeonato->nombre,
            'competiciones' => $competicionesConCategoria,
        ]);
    }

    /**
     * Obtener el nombre de una competición específica de un campeonato
     *
     * @param int $campeonatoId El ID del campeonato
     * @param int $competicionId El ID de la competición
     * @return \Illuminate\Http\JsonResponse
     */
    public function getNombreCompeticion($campeonatoId, $competicionId)
    {
        try {
            $campeonato = Campeonato::find($campeonatoId);
            // Buscar la competición dentro del campeonato especificado
            $competicion = Competicion::where('campeonato_id', $campeonatoId)
                ->where('id', $competicionId)
                ->first();

            if (!$competicion) {
                return response()->json([
                    'success' => false,
                    'message' => 'No se encontró la competición especificada en este campeonato'
                ], 404);
            }

            // Devolver solamente el nombre de la competición
            return response()->json([
                'nombreCampeonato' => $campeonato->nombre,
                'nombreCompeticion' => $competicion->categoria->nombre
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error al obtener el nombre de la competición',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    public function eliminarCompeticiones(Campeonato $campeonato)
    {
        $competiciones = $campeonato->competiciones;
        $franjas = $campeonato->franjas;
        try {
            foreach ($competiciones as $competicion) {
                $competicion->delete();
            }
            foreach ($franjas as $franja) {
                $franja->tanda_id = null;
            }
            return response()->json(['message' => 'Competiciones eliminadas con éxito']);
        } catch (\Illuminate\Database\QueryException $ex) {
            return response()->json(['message' => 'Error al eliminar competiciones']);
        }
    }


    public function porCampeonatoYCompeticion(Campeonato $campeonato, Competicion $competicion)
    {
        $relaciones = ['inscripciones.grupo'];
        $competiciones = Competicion::where('campeonato_id', $campeonato->id)->where('id', $competicion->id)->with($relaciones)->first();
        return new CompeticionResource($competiciones);
    }




    /**
     * Display a listing of the resource.
     */
    public function index(Campeonato $campeonato)
    {
        $relaciones = ['inscripciones.grupo'];
        $competiciones = Competicion::where('campeonato_id', $campeonato->id)->with($relaciones)->get();
        return CompeticionResource::collection($competiciones);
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
    public function show(Competicion $competicion)
    {
        $competicion->load(['inscripciones.grupo']);
        return new CompeticionResource($competicion);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(CompeticionRequest $request, $id)
    {

        $competicion = Competicion::findOrFail($id);
        $competicion->update($request->validated());
        return response()->json($competicion, 200);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        //
    }
}
