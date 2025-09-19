<?php

namespace App\Http\Resources;

use App\Models\Campeonato;
use App\Models\Competicion;
use App\Models\Grupo;
use App\Models\Tanda;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class CategoriaConDatosResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $grupos = Grupo::select('grupos.*')
            ->join('inscripciones', 'grupos.id', '=', 'inscripciones.grupo_id')
            ->join('competiciones', 'inscripciones.competicion_id', '=', 'competiciones.id')
            ->where('competiciones.categoria_id', $this->id)
            ->get();
        $rondasNoTerminadas = $this->getRondasNoTerminadas($this->id);
        return $this->additional;
        $idCampeonato = $this->additional['campeonato_id'];
        $competicion = Competicion::where('campeonato_id', $idCampeonato)
            ->where('categori_id', $this->id)->first();
        return [
            'id_categoria' => $this->id,
            'id_competicion' => $competicion ? $competicion->id : null,
            'nombre_categoria' => $this->nombre,
            'oficial' => $this->oficial,
            'descripcion' => $this->descripcion,
            'rondas_no_terminadas' => $rondasNoTerminadas,
            'ronda_en_curso' => count($rondasNoTerminadas) != 0 ? $rondasNoTerminadas[0] : null,
            'grupos' => GrupoResource::collection($grupos),

        ];
    }

    public function rondaTerminada($idRondaCompeticion)
    {
        $tandas = Tanda::where('ronda_id', $idRondaCompeticion)->get();
        foreach ($tandas as $tanda) {
            if (!$tanda->publicada) {
                return false;
            }
        }
        return true;
    }

    public function getRondasNoTerminadas($idCategoria)
    {
        $rondas_competiciones = Competicion::where('categoria_id', $idCategoria)->first()->rondas_competiciones;

        $rondasNoTerminadas = [];
        foreach ($rondas_competiciones as $ronda_competicion) {
            if (!$this->rondaTerminada($ronda_competicion->id)) {
                $rondasNoTerminadas[] = $ronda_competicion->ronda->nombre;
            }
        }
        return $rondasNoTerminadas;
    }

    public function getGruposPorCategoriaYFecha($idCategoria, $fecha)
    {
        $grupos = Grupo::select('grupos.*')
            ->join('inscripciones', 'grupos.id', '=', 'inscripciones.grupo_id')
            ->join('competiciones', 'inscripciones.competicion_id', '=', 'competiciones.id')
            ->join('rondas_competiciones', 'competiciones.id', '=', 'rondas_competiciones.competicion_id')
            ->join('tandas', 'rondas_competiciones.id', '=', 'tandas.ronda_id')
            ->join('franjas', 'tandas.id', '=', 'franjas.tanda_id')
            ->where('competiciones.categoria-id', $idCategoria)
            ->where('franjas.inicio', $fecha)
            ->get();
    }
}
