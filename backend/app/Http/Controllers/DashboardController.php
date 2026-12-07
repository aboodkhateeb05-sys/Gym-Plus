<?php

namespace App\Http\Controllers;

use App\Http\Resources\DashboardResource;
use App\Services\DashboardService;
use Illuminate\Http\Request;

class DashboardController extends MainController
{
    public function __construct(private DashboardService $service) {}

    public function show(Request $request): DashboardResource
    {
        return new DashboardResource($this->service->snapshot($request->user()));
    }
}
