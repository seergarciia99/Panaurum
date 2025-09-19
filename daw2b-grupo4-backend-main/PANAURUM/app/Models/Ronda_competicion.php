<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Ronda_competicion extends Model
{
    protected $table = 'rondas_competiciones';
    public $timestamps = false;
    protected $fillable = [
        'competicion_id',
        'ronda_id',
        'orden',
        'doble_heat'
    ];


    public function ronda(){

        return $this->belongsTo(Ronda::class);
    }

    public function tandas()
    {
        return $this->hasMany(Tanda::class, 'ronda_id', 'id');
    }

    public function competicion(){
        return $this->belongsTo(Competicion::class);
    }


}
