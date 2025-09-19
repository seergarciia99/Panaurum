<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Patrocinador extends Model
{
    protected $table = 'patrocinadores';
    public $timestamps = false;
    protected $fillable = [
        'nombre',
        'logo',

    ];
    public function tandas()
    {
        return $this->hasMany(Tanda::class);
    }


}
