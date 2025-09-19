<?php

namespace App\Http\Resources;

use App\Models\Campeonato;
use App\Models\Categoria;
use App\Models\Competicion;
use App\Models\Grupo;
use App\Models\Participante;
use App\Models\Ronda;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class PrimeraRondaResource extends JsonResource
{

    public function toArray(Request $request): array
    {
        $campeonato = $request->route('campeonato');
        $randomGrupos=random_int(2, 150);
        return [
           /*  'id_competicion' => Competicion::where('categoria_id', $this->id)
                ->where('campeonato_id', $campeonato->id)->first()->id, */
            'id_categoria'=>$this->id,
            'categoria' => $this->nombre,
            'num_grupos' => $randomGrupos/* $this->getParticipantesPorCategoria($this->id, $campeonato->id) */,
            'primera_ronda' => ($this->getPrimeraRonda($randomGrupos, $campeonato))->nombre,
            'numero_tandas' => $this->getNumeroTandas($randomGrupos, $campeonato),
            'num_grupos_tanda' => $this->getNumParticipanatesPorTanda($randomGrupos, $campeonato),
            'num_cajones' => $campeonato->cajones
        ];
    }

    function getParticipantesPorCategoria($idCategoria, $idCampeonato)
    {
        $numParticipantes = Grupo::select('grupos.*')
            ->join('inscripciones', 'grupos.id', '=', 'inscripciones.grupo_id')
            ->join('competiciones', 'inscripciones.competicion_id', '=', 'competiciones.id')
            ->where('competiciones.categoria_id', '=', $idCategoria)
            ->where('competiciones.campeonato_id', '=', $idCampeonato)
            ->distinct('grupos.id')
            ->count();
        return $numParticipantes;
    }

    function getPrimeraRonda($randomGrupos, Campeonato $campeonato)
    {
        $numParticipantes =$randomGrupos; /* $this->getParticipantesPorCategoria($idCategoria, $campeonato->id); */
        $numCajones = $campeonato->cajones;
        if ($numParticipantes == 0) {
            return null;
        } else if ($numParticipantes > $numCajones * pow(2, (3 - 1))) {
            return Ronda::where('nombre', 'Clasificación')->first();
        } else if ($numParticipantes > $numCajones * pow(2, (2 - 1))) {
            return Ronda::where('nombre', 'Cuartos de final')->first();
        } else if ($numParticipantes > $numCajones * pow(2, (1 - 1))) {
            return Ronda::where('nombre', 'Semifinales')->first();
        } else {
            return Ronda::where('nombre', 'Final')->first();
        }
    }

    function getNumeroTandas($randomGrupos, Campeonato $campeonato)
    {
        $numCajones = $campeonato->cajones;
        $numParticipantes = $randomGrupos;/* $this->getParticipantesPorCategoria($idCategoria, $campeonato->id); */
        return ceil($numParticipantes / $numCajones);
    }

    function getNumParticipanatesPorTanda($randomGrupos, Campeonato $campeonato)
    {
        $numCajones = $campeonato->cajones;
        $numTandas = $this->getNumeroTandas($randomGrupos, $campeonato);
        $numParticipantes = $randomGrupos;/* $this->getParticipantesPorCategoria($idCategoria, $campeonato->id); */
        if ($numTandas == 0) {
            return ["personas_tanda" => 0, "resto" => 0];
        } else if ($numParticipantes < $numCajones) {
            return ["personas_tanda" => $numParticipantes, "resto" => 0];
        } else if ($numParticipantes % $numTandas == 0) {
            return ["personas_tanda" => $numParticipantes / $numTandas, "resto" => 0];;
        } else {
            $resto = $numParticipantes % $numTandas;
            $personasTanda = floor($numParticipantes / $numTandas);
            return ["personas_tanda" => $personasTanda, "resto" => $resto];
        }
    }
}
