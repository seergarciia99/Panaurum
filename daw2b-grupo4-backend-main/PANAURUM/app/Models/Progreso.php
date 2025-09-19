<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Progreso extends Model
{

    public $timestamps=false;
    protected $fillable=['ronda_id', 'grupo_id', 'clasificado'];

    public function grupo(){
        $this->belongsTo(Grupo::class);
    }

    public function ronda_competicion(){
        $this->belongsTo(Ronda_competicion::class);
    }

}
