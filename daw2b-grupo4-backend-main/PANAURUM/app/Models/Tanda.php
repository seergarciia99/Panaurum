<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Tanda extends Model
{
    protected $table = 'tandas';
    public $timestamps = false;
    protected $fillable = [
        'ronda_id',
        'subheat',
        'numero_competidores',
        'penalizacion_pepita_no_encontrada',
        'numero_pepitas',
        'patrocinador_id',
        'valida',
        'publicada'
    ];

    public function patrocinador()
    {
        return $this->belongsTo(Patrocinador::class);
    }

    public function rondaCompeticion()
    {
        return $this->belongsTo(Ronda_competicion::class, 'ronda_id', 'id');
    }

    public function franja()
    {
        return $this->hasMany(Franja::class);
    }

    public function resultados()
    {
        return $this->hasMany(Resultado::class);
    }


}
