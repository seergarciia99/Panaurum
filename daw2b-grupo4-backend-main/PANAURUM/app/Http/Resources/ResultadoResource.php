<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ResultadoResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id_resultado' => $this->id,
            'numero_cajon' => $this->numero_cajon,
            'id_grupo' => $this->grupo_id,
            'tiempo_pulsador' => $this->tiempo_pulsador,
            'pepitas_encontradas' => $this->pepitas_encontradas,
            'grupo_id' => $this->grupo_id,
            'grupo_nombre' => $this->grupo->nombre,
            'pais' => $this->grupo->pais,
            'region' => $this->grupo->region
        ];
    }
}
