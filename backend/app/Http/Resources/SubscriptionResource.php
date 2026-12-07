<?php

namespace App\Http\Resources;

use App\Services\MembershipDates;
use Illuminate\Http\Request;

class SubscriptionResource extends MainResource
{
    public function toArray(Request $request): array
    {
        return [
            'id_sub' => $this->id_sub,
            'id_member' => $this->id_member,
            'id_plan' => $this->id_plan,
            'id_user' => $this->id_user,
            'type' => $this->type,
            'start_date' => $this->start_date->toDateString(),
            'end_date' => $this->end_date->toDateString(),
            'amount_paid' => $this->amount_paid,
            'status' => MembershipDates::status($this->status, $this->end_date),
            'created_at' => $this->created_at->toIso8601String(),
        ];
    }
}
