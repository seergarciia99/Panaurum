<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Campeonato;
use App\Models\Patrocinador;
use Exception;
use Illuminate\Http\Request;

class PatrocinadorApiController extends Controller
{



    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $patrocinadores = Patrocinador::all();
        return response()->json($patrocinadores, 201);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        try {
            $patrocinador =Patrocinador::create($request->all());


            return response()->json($patrocinador, 201);


        } catch (Exception $e) {
            return response()->json([
                'message' => 'Error al crear el patrocinador',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {

    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        $patrocinador = Patrocinador::find($id);
        $patrocinador->update($request->all());
        return response()->json($patrocinador, 201);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        //
    }
}
