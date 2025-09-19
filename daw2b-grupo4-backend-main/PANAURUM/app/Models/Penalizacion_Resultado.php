<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Penalizacion_Resultado extends Model
{
    protected $table='penalizaciones_resultados';
    public $timestamps=false;
    protected $fillable=['penalizacion_id', 'resultado_id', 'tipo', 'observaciones'];

    public function resultado(){
        return $this->belongsTo(Resultado::class);
    }

    public function penalizacion(){
        return $this->belongsTo(Penalizacion::class);
    }
}
