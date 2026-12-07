<?php

namespace App\Http\Requests;

class StoreMemberRequest extends MainRequest
{
    public function rules(): array
    {
        return [
            'name_full' => ['required', 'string', 'min:2', 'max:100'],
            'phone' => ['required', 'string', 'regex:/^\\+?[0-9 -]{7,20}$/', 'max:20'],
            'join_date' => ['required', 'date_format:Y-m-d', 'after_or_equal:0001-01-01'],
        ];
    }
}
