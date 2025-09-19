<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Ronda extends Model
{
    protected $table = 'rondas';
    public $timestamps = false;
    protected $fillable = [
        'nombre',

    ];

    public function rondas_competiciones()
    {
        return $this->hasMany(Ronda_competicion::class);
    }
}
