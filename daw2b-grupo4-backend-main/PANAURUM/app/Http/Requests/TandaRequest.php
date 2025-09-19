<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class TandaRequest extends FormRequest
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
            'ronda_id' => 'sometimes|exists:rondas,id',
            'subheat' => 'sometimes|string|max:255',
            'numero_competidores' => 'sometimes|integer|min:0',
            'numero_pepitas' => 'sometimes|integer|min:0',
            'patrocinador_id' => 'sometimes|nullable|exists:patrocinadores,id',
            'valida' => 'sometimes|boolean',
            'publicada' => 'sometimes|boolean',
        ];
    }
}
