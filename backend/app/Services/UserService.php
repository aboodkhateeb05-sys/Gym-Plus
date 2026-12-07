<?php

namespace App\Services;

use App\Models\User;
use App\Repositories\UserRepository;
use Illuminate\Database\Eloquent\Collection;

class UserService extends MainService
{
    public function __construct(private UserRepository $users) {}

    public function all(): Collection
    {
        return $this->users->all();
    }

    public function find(int $id): User
    {
        return $this->users->find($id);
    }

    public function create(array $inputs): User
    {
        abort_if($this->users->byUsername($inputs['username']), 409, 'err_username_taken');

        return $this->users->create($inputs);
    }

    public function update(int $id, array $inputs, User $actor): User
    {
        $user = $this->find($id);
        abort_if($user->is($actor) && ($inputs['role'] ?? 'Admin') !== 'Admin', 409, 'err_self_role');

        if (isset($inputs['username'])) {
            $match = $this->users->byUsername($inputs['username']);
            abort_if($match && ! $match->is($user), 409, 'err_username_taken');
        }

        return $this->users->update($user, $inputs);
    }

    public function delete(int $id, User $actor): void
    {
        $user = $this->find($id);
        abort_if($user->is($actor), 409, 'err_self_role');
        $this->users->delete($user);
    }
}
