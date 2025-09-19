<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Inscripcion extends Model
{
    protected $table = 'inscripciones';
    public $timestamps = false;
    protected $fillable = [
        'competicion_id',
        'grupo_id',
        'euros',
        'pagado',
        'punto_venta',
        'observaciones'
    ];

    public function competicion()
    {
        return $this->belongsTo(Competicion::class, 'competicion_id');
    }

    public function grupo()
    {
        return $this->belongsTo(Grupo::class, 'grupo_id');
    }




}
