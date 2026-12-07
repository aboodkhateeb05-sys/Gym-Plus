<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreSubscriptionRequest;
use App\Http\Resources\SubscriptionResource;
use App\Services\SubscriptionService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class SubscriptionController extends MainController
{
    public function __construct(private SubscriptionService $service) {}

    public function index(): AnonymousResourceCollection
    {
        return SubscriptionResource::collection($this->service->all());
    }

    public function show(int $subscription): SubscriptionResource
    {
        return new SubscriptionResource($this->service->find($subscription));
    }

    public function store(StoreSubscriptionRequest $request): JsonResponse
    {
        $subscription = $this->service->create($request->validated(), $request->user()->id_user);

        return (new SubscriptionResource($subscription))->response()->setStatusCode(201);
    }

    public function renew(Request $request, int $subscription): JsonResponse
    {
        return (new SubscriptionResource($this->service->renew($subscription, $request->user()->id_user)))->response()->setStatusCode(200);
    }

    public function freeze(Request $request, int $subscription): JsonResponse
    {
        return (new SubscriptionResource($this->service->freeze($subscription, $request->user()->id_user)))->response()->setStatusCode(200);
    }

    public function resume(int $subscription): SubscriptionResource
    {
        return new SubscriptionResource($this->service->resume($subscription));
    }

    public function cancel(Request $request, int $subscription): JsonResponse
    {
        return (new SubscriptionResource($this->service->cancel($subscription, $request->user()->id_user)))->response()->setStatusCode(200);
    }
}
