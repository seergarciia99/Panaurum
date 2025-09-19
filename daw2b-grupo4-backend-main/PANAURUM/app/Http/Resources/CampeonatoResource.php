<?php

namespace App\Http\Resources;

use App\Models\Categoria;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class CampeonatoResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'nombre' => $this->nombre,
            'descripcion' => $this->descripcion,
            'fecha_inicio' => $this->fecha_inicio,
            'fecha_fin' => $this->fecha_fin,
            'cajones' => $this->cajones,
            'duracion_heat_minutos' => $this->duracion_heat_minutos,
            'activo' => $this->activo,
            'penalizaciones'=>$this->penalizacion_pepita_no_encontrada,
            'competiciones'=>CompeticionCampeonatoResource::collection($this->competiciones),
            /* 'categorias' => $this->whenLoaded('competiciones', function () {
                return CategoriaResource::collection(
                    $this->competiciones
                        ->pluck('categoria') 
                );
            }), */


        ];
    }
}
