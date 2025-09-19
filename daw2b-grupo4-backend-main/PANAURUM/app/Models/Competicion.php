<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Competicion extends Model
{
    protected $table = 'competiciones';
    public $timestamps = false;
    protected $fillable = [
        'campeonato_id',
        'categoria_id',
        'doble_heat',
        'maximo_participantes'
    ];

    public function categoria()
    {
        return $this->belongsTo(Categoria::class, 'categoria_id');
    }

    public function campeonato()
    {
        return $this->belongsTo(Campeonato::class, 'campeonato_id'); // 'categoria_id' es la clave foránea en la tabla 'competiciones'
    }

    public function inscripciones()
    {
        return $this->hasMany(Inscripcion::class, 'competicion_id');
    }
   /*  public function grupos()
    {
        return $this->belongsToMany(Grupo::class, 'inscripciones', 'competicion_id', 'grupo_id');
    } */

    public function rondas_competiciones(){
        return $this->hasMany(Ronda_competicion::class);
    }

    public function penalizaciones(){
        return $this->belongsToMany(Penalizacion::class);
    }
}
