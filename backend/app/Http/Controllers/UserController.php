<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreUserRequest;
use App\Http\Requests\UpdateUserRequest;
use App\Http\Resources\MessageResource;
use App\Http\Resources\UserResource;
use App\Services\UserService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class UserController extends MainController
{
    public function __construct(private UserService $service) {}

    public function index(): AnonymousResourceCollection
    {
        return UserResource::collection($this->service->all());
    }

    public function show(int $user): UserResource
    {
        return new UserResource($this->service->find($user));
    }

    public function store(StoreUserRequest $request): JsonResponse
    {
        return (new UserResource($this->service->create($request->validated())))->response()->setStatusCode(201);
    }

    public function update(UpdateUserRequest $request, int $user): UserResource
    {
        return new UserResource($this->service->update($user, $request->validated(), $request->user()));
    }

    public function destroy(Request $request, int $user): MessageResource
    {
        $this->service->delete($user, $request->user());

        return new MessageResource('deleted');
    }
}
