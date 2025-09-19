<?php

namespace App\Http\Resources;

use App\Models\Ronda_competicion;
use App\Models\Tanda;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class RondasCompeticionesResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id_ronda_competicion' => $this->id,
            'nombre' => $this->ronda->nombre,
            //'categoria'=>$this->competicion->categoria->nombre,
            'total_tandas' => Tanda::where('ronda_id', $this->id)
                ->where('subheat', 'A')
                ->count(),
            'doble_heat'=>$this->doble_heat==1 ? "si" : "no",
            'competidores_progreso' => $this->getProgreso($this->resource, $this->orden),
            'tandas' => TandasRondasCompeticionesResource::collection($this->tandas)
        ];
    }

    public function getProgreso(Ronda_competicion $rondaCompeticion, $orden)
    {
        /*  Final (orden: 1): 30 * 2^(1-1) = 30
        Semifinales (orden: 2): 30 * 2^(2-1) = 60
        Cuartos (orden: 3): 30 * 2^(3-1) = 120 */
        if ($orden == 1) {
            return 1;
        }
        $campeonato = $rondaCompeticion->competicion->campeonato;
        $cajones = $campeonato->cajones;
        return $cajones * pow(2, $orden - 2);
    }
}
