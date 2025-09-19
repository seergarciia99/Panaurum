<?php

namespace App\Http\Resources;

use App\Models\Tanda;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class TandasRondasCompeticionesResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $tandasA = Tanda::where('ronda_id', $this->rondaCompeticion->id)
            ->where('subheat', 'A')
            ->pluck('id')->toArray();
        $tandasB = Tanda::where('ronda_id', $this->rondaCompeticion->id)
            ->where('subheat', 'B')
            ->pluck('id')->toArray();
        $resultados = $this->resultados;

        return [
            'id' => $this->id,
            'num_tanda' => array_search($this->id, $this->subheat == 'A' ? $tandasA : $tandasB) + 1,
            'subheat' => $this->subheat,
            'numero_competidores' => $this->numero_competidores,
            'franja'=>new FranjaResource($this->franjas),
            'numero_pepitas' => $this->numero_pepitas,
            'patrocinador' => $this->patrocinador ? $this->patrocinador->nombre : null,
            'resultados'=>$resultados ? ResultadoResource::collection($resultados) : null
        ];
    }
}
