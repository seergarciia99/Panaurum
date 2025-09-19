<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Grupo extends Model
{
    public $timestamps=false;
    protected $fillable=['nombre', 'pais', 'region'];

    public function participantes()
    {

        return $this->belongsToMany(Participante::class, 'grupos_participantes', 'grupo_id', 'participante_id');
    }

    public function resultados(){
        return $this->hasMany(Resultado::class);
    }

    public function inscipciones(){
        return $this->hasMany(Inscripcion::class);
    }

    public function progresos(){
        return $this->hasMany(Progreso::class);
    }


    public function competiciones()
    {
        return $this->belongsToMany(Competicion::class, 'inscripciones', 'grupo_id', 'competicion_id');
    }
}
