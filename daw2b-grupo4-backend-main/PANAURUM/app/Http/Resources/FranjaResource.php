<?php

namespace App\Http\Resources;

use App\Models\Categoria;
use App\Models\Ronda;
use DateTime;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class FranjaResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $fechaInicio = new DateTime($this->inicio);
        $horaFin =  date('H:i:s', strtotime($this->inicio . ' +30 minutes'));
        $ronda = Ronda::join('rondas_competiciones', 'rondas.id', '=', 'rondas_competiciones.ronda_id')
            ->join('tandas', 'rondas_competiciones.id', 'tandas.ronda_id')
            ->join('franjas', 'tandas.id', '=', 'franjas.tanda_id')
            ->where('franjas.id', $this->id)
            ->select('rondas.nombre')
            ->value('nombre');

        $categoria = Categoria::join('competiciones', 'categorias.id', '=', 'competiciones.categoria_id')
            ->join('rondas_competiciones', 'competiciones.id', 'rondas_competiciones.competicion_id')
            ->join('tandas', 'rondas_competiciones.id', '=', 'tandas.ronda_id')
            ->join('franjas', 'tandas.id', '=', 'franjas.tanda_id')
            ->where('franjas.id', $this->id)
            ->select('categorias.nombre')
            ->value('nombre');

        return [
            'fecha' => $fechaInicio->format('Y-m-d'),
            'hora_inicio' => $fechaInicio->format('H:i:s'),
            'hora_fin' => $horaFin,
            'ronda' => $ronda,
            'categoria' => $categoria
        ];
    }
}
