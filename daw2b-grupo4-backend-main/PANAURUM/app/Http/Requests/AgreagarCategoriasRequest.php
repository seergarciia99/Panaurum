<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class AgreagarCategoriasRequest extends FormRequest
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
            'id_categoria'=>'required|integer|min:1',
            //'ids_categorias.*'=>'required|integer',
            'doble_heat'=>'required|boolean'
        ];
    }

    public function messages(){
        return [
            'ids_categorias.required'=>'Campo ids_categorias no puede ser vacío',
            'ids_categorias.array'=>'Campo ids_categorias debe ser de tipo array',
            'ids_categorias.min'=>'Campo ids_categorias tiene que tener al menos 1 elemento',
            'ids_categorias.*.integer'=>'Los ids tienen que ser de tipo integer',
            'doble_heat.required'=>'El campo doble_heat es obligatorio',
            'doble_heat.boolean'=>'doble_heat es de tipo boolean',
            
        ];
    }
}
