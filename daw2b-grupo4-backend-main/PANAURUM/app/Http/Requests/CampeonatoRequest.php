<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class CampeonatoRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
        'nombre' => 'required|string|max:100',
        'logo' => 'nullable|string|max:100',
        'descripcion' => 'nullable|string',
        'fecha_inicio' => 'required|date',  
        'fecha_fin' => 'required|date',
        'cajones' => 'required|integer',
        'duracion_heat_minutos' => 'nullable|integer',
        'penalizacion_pepita_no_encontrada' =>'nullable',
        'activo'=>'required'
        ];
    }
}
