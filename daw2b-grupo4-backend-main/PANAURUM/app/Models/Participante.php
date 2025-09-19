<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Participante extends Model
{
    public $timestamps=false;
    protected $fillable=['nombre', 'apellidos', 'email', 'fecha_nacimiento', 'telefono', 'pais', 'region', 'poblacion'];

    public function grupos()
    {

        return $this->belongsToMany(Grupo::class, 'grupos_participantes', 'participante_id', 'grupo_id');
    }
    public function usuario(){
        return $this->hasOne(Usuario::class);
        }

}
