<?php

namespace App\Repositories;

use App\Models\Plan;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;

class PlanRepository extends MainRepository
{
    protected function query(): Builder
    {
        return Plan::query();
    }

    public function available(): Collection
    {
        return $this->query()->where('status', 'Active')->orderBy('id_plan')->get();
    }

    public function lock(int $id): Plan
    {
        return $this->query()->sharedLock()->findOrFail($id);
    }
}
