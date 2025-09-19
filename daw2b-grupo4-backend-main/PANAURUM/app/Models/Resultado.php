<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Resultado extends Model
{
    public $timestamps=false;
    protected $fillable=['tanda_id', 'numero_cajon', 'grupo_id', 'tiempo_pulsador', 'pepitas_encontradas'];

    public function grupo(){
        return $this->belongsTo(Grupo::class);
    }

    public function penalizaciones_resultados(){
        return $this->hasMany(Penalizacion_Resultado::class);
    }
    public function tanda(){
        return $this->belongsTo(Tanda::class);
    }
}
