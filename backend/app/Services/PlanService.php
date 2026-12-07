<?php

namespace App\Services;

use App\Models\Plan;
use App\Repositories\PlanRepository;
use Illuminate\Database\Eloquent\Collection;

class PlanService extends MainService
{
    public function __construct(private PlanRepository $plans) {}

    public function all(bool $isAdmin): Collection
    {
        return $isAdmin ? $this->plans->all() : $this->plans->available();
    }

    public function find(int $id, bool $isAdmin): Plan
    {
        $plan = $this->plans->find($id);
        abort_if(! $isAdmin && $plan->status !== 'Active', 404);

        return $plan;
    }

    public function create(array $inputs): Plan
    {
        return $this->plans->create($inputs);
    }

    public function update(int $id, array $inputs): Plan
    {
        return $this->plans->update($this->plans->find($id), $inputs);
    }

    public function delete(int $id): void
    {
        $this->plans->delete($this->plans->find($id));
    }
}
