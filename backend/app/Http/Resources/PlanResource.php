<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;

class PlanResource extends MainResource
{
    public function toArray(Request $request): array
    {
        return [
            'id_plan' => $this->id_plan,
            'name_plan' => $this->name_plan,
            'duration_days' => $this->duration_days,
            'price_amount' => $this->price_amount,
            'status' => $this->status,
        ];
    }
}
