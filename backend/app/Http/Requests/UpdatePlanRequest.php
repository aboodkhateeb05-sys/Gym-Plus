<?php

namespace App\Http\Requests;

class UpdatePlanRequest extends StorePlanRequest
{
    public function rules(): array
    {
        return array_map(fn (array $rules): array => ['sometimes', ...$rules], parent::rules());
    }
}
