<?php

namespace App\Http\Requests;

class StoreUserRequest extends MainRequest
{
    public function rules(): array
    {
        return [
            'name_full' => ['required', 'string', 'min:2', 'max:100'],
            'username' => ['required', 'string', 'min:3', 'max:60'],
            'password' => ['required', 'string', 'min:8', 'max:72', 'regex:/\\A[^\\x00-\\x1F\\x7F]+\\z/u', function ($attribute, $value, $fail): void {
                if (is_string($value) && strlen($value) > 72) {
                    $fail('The password must be at most 72 bytes.');
                }
            }],
            'role' => ['required', 'in:Admin,User'],
        ];
    }
}
