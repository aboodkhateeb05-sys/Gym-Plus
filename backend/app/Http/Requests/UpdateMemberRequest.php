<?php

namespace App\Http\Requests;

class UpdateMemberRequest extends StoreMemberRequest
{
    public function rules(): array
    {
        return array_map(fn (array $rules): array => ['sometimes', ...$rules], parent::rules());
    }
}
