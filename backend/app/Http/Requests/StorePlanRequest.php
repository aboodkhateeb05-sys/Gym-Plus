<?php

namespace App\Http\Requests;

class StorePlanRequest extends MainRequest
{
    public function rules(): array
    {
        return [
            'name_plan' => ['required', 'string', 'max:80'],
            'duration_days' => ['required', 'integer', 'min:1', 'max:2147483647'],
            'price_amount' => ['required', 'numeric', 'decimal:0,2', 'between:0,99999999.99'],
            'status' => ['sometimes', 'required', 'in:Active,Inactive'],
        ];
    }
}
