<?php

namespace App\Http\Requests;

class LoginRequest extends MainRequest
{
    public function rules(): array
    {
        return [
            'username' => ['required', 'string', 'max:60'],
            'password' => ['required', 'string', 'max:255'],
        ];
    }
}
