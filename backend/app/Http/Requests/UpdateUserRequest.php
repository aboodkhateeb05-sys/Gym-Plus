<?php

namespace App\Http\Requests;

class UpdateUserRequest extends StoreUserRequest
{
    public function rules(): array
    {
        return array_map(fn (array $rules): array => ['sometimes', ...$rules], parent::rules());
    }
}
