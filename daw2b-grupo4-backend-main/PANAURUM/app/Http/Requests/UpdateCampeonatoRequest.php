<?php

namespace App\Http\Requests;

use DateTime;
use Illuminate\Foundation\Http\FormRequest;

class UpdateCampeonatoRequest extends FormRequest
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
        $metodo = $this->method();
        $hoy = (new DateTime())->format('Y-m-d');
        if ($metodo == 'PUT') {
            return [
                'nombre' => 'required|string|unique:campeonatos',
                'fecha_inicio' => ['required', 'date', "after_or_equal:$hoy"],
                'fecha_fin' => ['required', 'date', "after:fecha_inicio"],
                'cajones' => 'required|integer|min:1',
                'penalizacion_pepita_no_encontrada' => 'nullable',
                'logo'=>'nullable'
                

            ];
        } else {
            return [
                'nombre' => 'sometimes|string|unique:campeonatos',
                'fecha_inicio' => ['sometimes', 'date', "after_or_equal:$hoy"],
                'fecha_fin' => ['sometimes', 'date', "after:fecha_inicio"],
                'cajones' => 'sometimes|integer|min:1',
                'penalizacion_pepita_no_encontrada' => 'nullable',
                'activo' => 'required',
                'logo'=>'sometimes'
            ];
        }
    }
}
