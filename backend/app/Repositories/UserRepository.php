<?php

namespace App\Repositories;

use App\Models\User;
use Illuminate\Database\Eloquent\Builder;

class UserRepository extends MainRepository
{
    protected function query(): Builder
    {
        return User::query();
    }

    public function byUsername(string $username): ?User
    {
        return $this->query()->whereRaw('lower(username) = lower(?)', [$username])->first();
    }
}
