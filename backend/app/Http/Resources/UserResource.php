<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;

class UserResource extends MainResource
{
    public function toArray(Request $request): array
    {
        return [
            'id_user' => $this->id_user,
            'name_full' => $this->name_full,
            'username' => $this->username,
            'role' => $this->role,
        ];
    }
}
