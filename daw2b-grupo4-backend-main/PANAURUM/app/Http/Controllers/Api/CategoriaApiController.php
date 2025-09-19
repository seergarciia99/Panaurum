<?php

namespace App\Http\Controllers\Api;

use App\Http\Resources\CategoriaCollection;
use App\Http\Resources\CategoriaConDatosResource;
use App\Models\Campeonato;
use App\Models\Categoria;
use Illuminate\Http\Request;
use App\Http\Controllers\Controller;

class CategoriaApiController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $categorias = Categoria::all();
        return new CategoriaCollection($categorias);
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

    public function getCategoriasConDatos(Campeonato $campeonato)
    {
        $categorias = Categoria::select('categorias.*')
            ->join('competiciones', 'competiciones.categoria_id','=', 'categorias.id')
            ->where('competiciones.campeonato_id', $campeonato->id)
            ->get();
        return CategoriaConDatosResource::collection($categorias)->additional(['campeonato_id' => $campeonato->id]);
    }
}
