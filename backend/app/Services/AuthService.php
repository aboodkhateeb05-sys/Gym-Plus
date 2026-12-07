<?php

namespace App\Services;

use App\Models\User;
use App\Repositories\UserRepository;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;

class AuthService extends MainService
{
    public function __construct(private UserRepository $users) {}

    public function login(array $credentials): User
    {
        $user = $this->users->byUsername($credentials['username']);

        abort_unless(
            $user && Hash::isHashed($user->password) && Hash::check($credentials['password'], $user->password),
            401,
            'err_invalid',
        );

        Auth::login($user);

        return $user;
    }
}
