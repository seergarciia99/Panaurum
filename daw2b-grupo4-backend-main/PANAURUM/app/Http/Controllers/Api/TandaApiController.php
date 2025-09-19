<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\TandaRequest;
use App\Models\Ronda_competicion;
use App\Models\Tanda;
use Illuminate\Http\Request;

class TandaApiController extends Controller
{

    public function sacarPepitas(Tanda $tanda)
    {
        return response()->json($tanda->numero_pepitas, 200);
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
    public function update(TandaRequest $request,  $id)
    {
        $tanda = Tanda::findOrFail($id);


        $tanda->update($request->validated());


        return response()->json($tanda, 200);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        //
    }

    public function insertarPepitas(Request $request, Tanda $tanda)
    {
        $request->validate([
            'numero_pepitas' => 'required|integer|min:1'
        ]);
        $tanda->update(['numero_pepitas' => $request->numero_pepitas]);
        return response()->json(['message' => 'pepitas insertadas']);
    }

    public function publicarTanda(Tanda $tanda)
    {
        $tanda->update(['publicada' => true]);
        return response()->json([
            'message' => 'tanda publicada con éxito',
            'ronda_terminada' => $this->rondaTerminada($tanda->ronda_id)
        ]);
    }

    public function rondaTerminada($idRondaCompeticion)
    {
        $tandas = Tanda::where('ronda_id', $idRondaCompeticion)->get();
        foreach ($tandas as $tanda) {
            if (!$tanda->publicada) {
                return false;
            }
        }
        return true;
    }
}
