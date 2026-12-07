<?php

namespace App\Http\Resources;

use App\Services\MembershipDates;
use Illuminate\Http\Request;

class MemberResource extends MainResource
{
    public function toArray(Request $request): array
    {
        return [
            'id_member' => $this->id_member,
            'name_full' => $this->name_full,
            'phone' => $this->phone,
            'join_date' => $this->join_date->toDateString(),
            'expiry_date' => $this->expiry_date?->toDateString(),
            'status' => MembershipDates::status($this->status, $this->expiry_date),
        ];
    }
}
