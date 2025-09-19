<?php

namespace App\Http\Resources;

use App\Models\Grupo;
use App\Models\Tanda;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class CrearResultadoResource extends JsonResource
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
            'tanda_id'=>$this->tanda_id,
            'subheat'=>Tanda::findOrFail($this->tanda_id)->subheat,
            'grupo_id'=>$this->grupo_id,
            'nombre_grupo'=>Grupo::findOrFail($this->grupo_id)->nombre
        ];
    }
}
