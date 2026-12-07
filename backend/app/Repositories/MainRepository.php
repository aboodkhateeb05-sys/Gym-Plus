<?php

namespace App\Repositories;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\Model;

abstract class MainRepository
{
    abstract protected function query(): Builder;

    public function all(): Collection
    {
        return $this->query()->orderByDesc($this->query()->getModel()->getKeyName())->get();
    }

    public function find(int $id): Model
    {
        return $this->query()->findOrFail($id);
    }

    public function create(array $input): Model
    {
        return $this->query()->create($input)->refresh();
    }

    public function update(Model $model, array $input): Model
    {
        $model->update($input);

        return $model->refresh();
    }

    public function delete(Model $model): void
    {
        $model->getConnection()->transaction(fn () => $model->delete());
    }
}
