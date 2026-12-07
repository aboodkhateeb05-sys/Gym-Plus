<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;

class DashboardResource extends MainResource
{
    public function toArray(Request $request): array
    {
        return [
            'members' => MemberResource::collection($this->resource['members']),
            'plans' => PlanResource::collection($this->resource['plans']),
            'users' => UserResource::collection($this->resource['users']),
            'subscriptions' => SubscriptionResource::collection($this->resource['subscriptions']),
            'current_subscriptions' => (object) $this->resource['current_subscriptions']->all(),
            'summary' => $this->resource['summary'],
        ];
    }
}
