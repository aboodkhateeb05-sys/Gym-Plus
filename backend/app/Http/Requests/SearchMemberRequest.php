<?php

namespace App\Http\Requests;

class SearchMemberRequest extends MainRequest
{
    public function rules(): array
    {
        return [
            'q' => ['sometimes', 'nullable', 'string', 'max:100'],
        ];
    }
}
