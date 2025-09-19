<?php

namespace App\Http\Resources;

use App\Models\Categoria;
use App\Models\Participante;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ParticipanteResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
       // $categorias = $this->getCategorias($this->id);

        return [
            'id' => $this->id,
            'nombre' => $this->nombre,
            'apellidos' => $this->apellidos,
            'email' => $this->email,
            'fecha_nacimiento' => $this->fecha_nacimiento,
            'telefono' => $this->telefono,
            'pais' => $this->pais,
            'region' => $this->region,
            'poblacion' => $this->poblacion,
            //'categorias'=>new CategoriaCollection($categorias),
            //'grupos'=>GrupoResource::collection($this->whenLoaded('categorias'))
        ];
    }

    function getCategorias($idParticipante)
    {

        $categorias = Categoria::join('competiciones', 'categorias.id', '=', 'competiciones.categoria_id')
            ->join('inscripciones', 'competiciones.id', '=', 'inscripciones.competicion_id')
            ->join('grupos', 'inscripciones.grupo_id', '=', 'grupos.id')
            ->join('grupos_participantes', 'grupos.id', '=', 'grupos_participantes.grupo_id')
            ->where('grupos_participantes.participante_id', $idParticipante)->get();
        return $categorias;
    }

   
    
}
