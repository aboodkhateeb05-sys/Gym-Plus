<?php

namespace App\Http\Controllers;

use App\Http\Requests\LoginRequest;
use App\Http\Resources\MessageResource;
use App\Http\Resources\UserResource;
use App\Services\AuthService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class AuthController extends MainController
{
    public function __construct(private AuthService $auth) {}

    public function session(Request $request): UserResource|MessageResource
    {
        return $request->user() ? new UserResource($request->user()) : new MessageResource('guest');
    }

    public function login(LoginRequest $request): UserResource
    {
        $user = $this->auth->login($request->validated());
        $request->session()->regenerate();

        return new UserResource($user);
    }

    public function logout(Request $request): MessageResource
    {
        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return new MessageResource('logged_out');
    }
}
