<?php

namespace App\Services;

use App\Models\Subscription;
use App\Models\User;
use App\Repositories\MemberRepository;
use App\Repositories\PlanRepository;
use App\Repositories\SubscriptionRepository;
use App\Repositories\UserRepository;
use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Collection as SupportCollection;

class DashboardService extends MainService
{
    public function __construct(
        private MemberRepository $members,
        private PlanRepository $plans,
        private UserRepository $users,
        private SubscriptionRepository $subscriptions,
    ) {}

    public function snapshot(User $actor): array
    {
        return $this->subscriptions->readSnapshot(function () use ($actor): array {
            $members = $this->members->all();
            $history = $this->subscriptions->all();
            $current = $this->subscriptions->currentByMember($members, $history);
            $isAdmin = $actor->role === 'Admin';

            return [
                'members' => $members,
                'plans' => $this->plans->all(),
                'users' => $isAdmin ? $this->users->all() : new Collection([$actor]),
                'subscriptions' => $history,
                'current_subscriptions' => $current->filter()->map(fn (Subscription $sub): int => $sub->id_sub),
                'summary' => $isAdmin ? $this->summarize($members->count(), $history, $current) : null,
            ];
        });
    }

    private function summarize(int $memberCount, Collection $history, SupportCollection $current): array
    {
        $counts = array_fill_keys(['Active', 'Expiring Soon', 'Expired', 'Frozen', 'Cancelled'], 0);
        foreach ($current->filter() as $subscription) {
            $counts[MembershipDates::status($subscription->status, $subscription->end_date)]++;
        }

        $now = CarbonImmutable::now();
        $monthly = [];
        $revenue = 0;
        foreach ($history as $subscription) {
            $month = $subscription->start_date->format('Y-m');
            $cents = (int) str_replace('.', '', $subscription->amount_paid);
            $monthly[$month] = ($monthly[$month] ?? 0) + $cents;
            $revenue += $cents;
        }

        return [
            'members' => $memberCount,
            'counts' => $counts,
            'revenue' => $revenue / 100,
            'monthRevenue' => ($monthly[$now->format('Y-m')] ?? 0) / 100,
            'monthlyRevenue' => (object) array_map(fn (int $cents): float => $cents / 100, $monthly),
        ];
    }
}
