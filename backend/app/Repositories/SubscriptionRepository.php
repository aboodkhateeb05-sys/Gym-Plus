<?php

namespace App\Repositories;

use App\Models\Member;
use App\Models\Subscription;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Collection as SupportCollection;
use Illuminate\Support\Facades\DB;

class SubscriptionRepository extends MainRepository
{
    protected function query(): Builder
    {
        return Subscription::query();
    }

    public function current(Member $member): ?Subscription
    {
        $history = $member->subscriptions();

        return (match ($member->status) {
            'Frozen' => $history->where('type', 'Freeze'),
            'Cancelled' => $history->where('type', 'Cancel'),
            default => $history->whereIn('type', ['New', 'Renewal']),
        })->orderByDesc('id_sub')->first();
    }

    public function latestPaid(Member $member): Subscription
    {
        return $member->subscriptions()->whereIn('type', ['New', 'Renewal'])
            ->orderByDesc('id_sub')->firstOrFail();
    }

    public function readSnapshot(callable $read): array
{
    if (DB::transactionLevel() === 0) {
        DB::statement(
            'SET TRANSACTION ISOLATION LEVEL REPEATABLE READ'
        );
    }

    return DB::transaction(function () use ($read): array {
        return $read();
    });
}

    public function currentByMember(Collection $members, Collection $history): SupportCollection
    {
        $grouped = $history->groupBy('id_member');

        return $members->mapWithKeys(function (Member $member) use ($grouped): array {
            $types = match ($member->status) {
                'Frozen' => ['Freeze'],
                'Cancelled' => ['Cancel'],
                default => ['New', 'Renewal'],
            };
            $current = $grouped->get($member->id_member)?->first(
                fn (Subscription $subscription): bool => in_array($subscription->type, $types, true),
            );

            return [$member->id_member => $current];
        });
    }
}
