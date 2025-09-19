<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Franja extends Model
{
    protected $fillable = ['campeonato_id','tanda_id','inicio','duracion_minutos'];
    public $timestamps = false;


    public function tanda()
    {
        return $this->belongsTo(Tanda::class);
    }


    public function campeonato()
    {
        return $this->belongsTo(Campeonato::class);
    }
}
