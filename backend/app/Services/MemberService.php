<?php

namespace App\Services;

use App\Models\Member;
use App\Repositories\MemberRepository;
use Illuminate\Database\Eloquent\Collection;

class MemberService extends MainService
{
    public function __construct(private MemberRepository $members) {}

    public function all(string $term = ''): Collection
    {
        return $this->members->search($term);
    }

    public function find(int $id): Member
    {
        return $this->members->find($id);
    }

    public function create(array $inputs): Member
    {
        return $this->members->create($inputs);
    }

    public function update(int $id, array $inputs): Member
    {
        return $this->members->update($this->find($id), $inputs);
    }

    public function delete(int $id): void
    {
        $this->members->delete($this->find($id));
    }
}
