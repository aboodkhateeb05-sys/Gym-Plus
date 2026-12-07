<?php

namespace App\Http\Controllers;

use App\Http\Requests\StorePlanRequest;
use App\Http\Requests\UpdatePlanRequest;
use App\Http\Resources\MessageResource;
use App\Http\Resources\PlanResource;
use App\Services\PlanService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class PlanController extends MainController
{
    public function __construct(private PlanService $service) {}

    public function index(Request $request): AnonymousResourceCollection
    {
        return PlanResource::collection($this->service->all($request->user()->role === 'Admin'));
    }

    public function show(Request $request, int $plan): PlanResource
    {
        return new PlanResource($this->service->find($plan, $request->user()->role === 'Admin'));
    }

    public function store(StorePlanRequest $request): JsonResponse
    {
        return (new PlanResource($this->service->create($request->validated())))->response()->setStatusCode(201);
    }

    public function update(UpdatePlanRequest $request, int $plan): PlanResource
    {
        return new PlanResource($this->service->update($plan, $request->validated()));
    }

    public function destroy(int $plan): MessageResource
    {
        $this->service->delete($plan);

        return new MessageResource('deleted');
    }
}
