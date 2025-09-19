<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\CategoriaCollection;
use App\Http\Resources\NumParticipantesPorCategoriaResource;
use App\Http\Resources\ParticipanteCollection;
use App\Http\Resources\ParticipanteResource;
use App\Http\Resources\PorPaisResource;
use App\Models\Campeonato;
use App\Models\Categoria;
use App\Models\Competicion;
use App\Models\Participante;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ParticipanteApiController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        // $relaciones = ['grupos', 'grupos.participantes'];
        // $participantes = Participante::with($relaciones)->get();
        $participantes = Participante::all();
        return new ParticipanteCollection($participantes);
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



    public function obtenerNumeroParticipantes($campeonatoId)
    {
        $campeonato = Campeonato::findOrFail($campeonatoId);

        $totalGruposInscritos = DB::table('inscripciones')
            ->join('competiciones', 'inscripciones.competicion_id', '=', 'competiciones.id')
            ->join('grupos', 'inscripciones.grupo_id', '=', 'grupos.id')
            ->where('competiciones.campeonato_id', $campeonatoId)
            ->distinct('grupos.id')
            ->count('grupos.id');


        return response()->json(['total_grupos_inscritos' => $totalGruposInscritos]);

    }

    public function obtenerNumeroParticipantesPorCampeonatoPorPais($campeonatoId)
    {

        $campeonato = Campeonato::findOrFail($campeonatoId);


        $participantesPorPais = DB::table('competiciones')
            ->join('inscripciones', 'competiciones.id', '=', 'inscripciones.competicion_id')
            ->join('grupos', 'inscripciones.grupo_id', '=', 'grupos.id')
            ->join('grupos_participantes', 'grupos.id', '=', 'grupos_participantes.grupo_id')
            ->join('participantes', 'grupos_participantes.participante_id', '=', 'participantes.id')
            ->where('competiciones.campeonato_id', $campeonatoId)
            ->select('grupos.pais')
            ->distinct()
            ->groupBy('grupos.pais')
            ->selectRaw('grupos.pais, count(distinct grupos.id) as total_participantes')
            ->get();


        return response()->json($participantesPorPais);
    }

    public function obtenerNumeroParticipantesPorRegion($campeonatoId)
    {

        $campeonato = Campeonato::findOrFail($campeonatoId);

        $participantesPorRegion = DB::table('competiciones')
            ->join('inscripciones', 'competiciones.id', '=', 'inscripciones.competicion_id')
            ->join('grupos', 'inscripciones.grupo_id', '=', 'grupos.id')
            ->join('grupos_participantes', 'grupos.id', '=', 'grupos_participantes.grupo_id')
            ->join('participantes', 'grupos_participantes.participante_id', '=', 'participantes.id')
            ->where('competiciones.campeonato_id', $campeonatoId)
            ->select('grupos.region')
            ->distinct()
            ->groupBy('grupos.region')
            ->selectRaw('grupos.region, count(distinct grupos.id) as total_participantes')
            ->get();


        return response()->json($participantesPorRegion);
    }

}
