<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;

class MessageResource extends MainResource
{
    public function toArray(Request $request): array
    {
        return ['message' => $this->resource];
    }
}
