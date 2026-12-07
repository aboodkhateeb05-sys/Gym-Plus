<?php

namespace App\Repositories;

use App\Models\Member;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;

class MemberRepository extends MainRepository
{
    protected function query(): Builder
    {
        return Member::query();
    }

    public function lock(int $id): Member
    {
        return $this->query()->lockForUpdate()->findOrFail($id);
    }

    public function search(string $term): Collection
    {
        if ($term === '') {
            return $this->all();
        }

        $pattern = '%'.addcslashes($term, '\\%_').'%';

        return $this->query()->where(function (Builder $query) use ($term, $pattern): void {
            $query->where('name_full', 'ilike', $pattern)->orWhere('phone', 'like', $pattern);
            if (ctype_digit($term) && (float) $term <= 2147483647) {
                $query->orWhere('id_member', (int) $term);
            }
        })->orderByDesc('id_member')->get();
    }
}
