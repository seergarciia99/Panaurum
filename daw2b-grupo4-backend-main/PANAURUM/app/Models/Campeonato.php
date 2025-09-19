<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Campeonato extends Model
{

    protected $table = 'campeonatos';
    public $timestamps = false;
    protected $fillable = ['nombre', 'logo', 'descripcion', 'fecha_inicio', 'fecha_fin', 'cajones', 'duracion_heat_minutos','activo'];



    public function franjas()
    {
        return $this->hasMany(Franja::class);
    }

    public function competiciones()
    {
        return $this->hasMany(Competicion::class);
    }
}
