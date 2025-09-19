<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class CompeticionCampeonatoResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id_competicion'=>$this->id,
            'categoria'=>$this->categoria->nombre,
            'doble_heat'=>$this->doble_heat
        ];
    }
}
