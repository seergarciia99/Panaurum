<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Penalizacion extends Model
{

    protected $table='penalizaciones';
    public $timestamps=false;
    protected $fillable=['codigo', 'descripcion', 'tiempo', 'oficial', 'warning'];

    public function penalizaciones_resultados(){
        return $this->hasMany(Penalizacion_Resultado::class);
    }

    public function competiciones(){
        return $this->belongsToMany(Competicion::class);
    }
}
