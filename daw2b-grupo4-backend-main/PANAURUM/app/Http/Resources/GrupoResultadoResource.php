<?php

namespace App\Http\Resources;

use App\Models\Resultado;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class GrupoResultadoResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $tanda_id = $this->additional['tanda_id'];
        $resultado = Resultado::where('grupo_id', $this->id)
            ->where('tanda_id', $tanda_id);
        return [
            'id_grupo' => $this->id,
            'nombre_grupo' => $this->nombre,
            'pais' => $this->pais,
            'region' => $this->region,
            'numero_cajon' => $resultado->numero_cajon,
            'tiempo_pulsador' => $resultado->tiempo_pulsador,
            'pepitas_encontradas' => $resultado->pepitas_encontradas
        ];
    }
}
