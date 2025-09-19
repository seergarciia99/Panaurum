<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class CompeticionResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [

            'id'=>$this->id,
            'categoria'=>$this->categoria->nombre,
            'rondas'=>RondasCompeticionesResource::collection($this->rondas_competiciones),
            'grupos'=>$this->whenLoaded('inscripciones', function () {
                return GrupoResource::collection(
                    $this->inscripciones
                        ->pluck('grupo') 
                );
            })
        ];
    }
}
