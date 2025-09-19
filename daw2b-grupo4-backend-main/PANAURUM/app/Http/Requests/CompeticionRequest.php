<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class CompeticionRequest extends FormRequest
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
            'campeonato_id' => 'sometimes|exists:campeonatos,id',
            'categoria_id' => 'sometimes|exists:categorias,id',
            'doble_heat' => 'sometimes|boolean',
            'maximo_participantes' => 'sometimes|integer|min:1',
        ];
    }
}
