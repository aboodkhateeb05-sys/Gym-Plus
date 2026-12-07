<?php

namespace App\Services;

use App\Models\Member;
use App\Models\Subscription;
use App\Repositories\MemberRepository;
use App\Repositories\PlanRepository;
use App\Repositories\SubscriptionRepository;
use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;

class SubscriptionService extends MainService
{
    public function __construct(
        private SubscriptionRepository $subscriptions,
        private MemberRepository $members,
        private PlanRepository $plans,
    ) {}

    public function all(): Collection
    {
        return $this->subscriptions->all();
    }

    public function find(int $id): Subscription
    {
        return $this->subscriptions->find($id);
    }

    public function create(array $inputs, int $actor): Subscription
    {
        return DB::transaction(function () use ($inputs, $actor): Subscription {
            $member = isset($inputs['id_member'])
                ? $this->members->lock($inputs['id_member'])
                : $this->members->create($inputs['member']);
            $current = $this->subscriptions->current($member);
            abort_if($current && in_array(MembershipDates::status($member->status, $current->end_date), [
                'Active', 'Expiring Soon', 'Frozen',
            ], true), 409, 'err_dup_sub');

            $plan = $this->plans->lock($inputs['id_plan']);
            abort_unless($plan->status === 'Active', 409, 'err_plan');
            $start = CarbonImmutable::parse($inputs['start_date']);
            abort_if($start->lt($member->join_date), 422, 'err_join_date');
            $end = $this->endDate($start, $plan->duration_days);

            return $this->record($member, [
                'id_plan' => $plan->id_plan,
                'id_user' => $actor,
                'type' => 'New',
                'start_date' => $start,
                'end_date' => $end,
                'amount_paid' => $inputs['amount_paid'] ?? $plan->price_amount,
                'status' => 'Active',
            ]);
        }, 3);
    }

    public function renew(int $id, int $actor): Subscription
    {
        return $this->change($id, ['Active', 'Expiring Soon', 'Expired'], function (Member $member, Subscription $current) use ($actor): Subscription {
            $plan = $this->plans->lock($current->id_plan);
            abort_unless($plan->status === 'Active', 409, 'err_plan');
            $start = MembershipDates::renewalStart($current->end_date, CarbonImmutable::today());

            return $this->record($member, [
                'id_plan' => $plan->id_plan,
                'id_user' => $actor,
                'type' => 'Renewal',
                'start_date' => $start,
                'end_date' => $this->endDate($start, $plan->duration_days),
                'amount_paid' => $plan->price_amount,
                'status' => 'Active',
            ]);
        });
    }

    public function freeze(int $id, int $actor): Subscription
    {
        return $this->recordEvent($id, $actor, 'Freeze', 'Frozen', ['Active', 'Expiring Soon']);
    }

    public function cancel(int $id, int $actor): Subscription
    {
        return $this->recordEvent($id, $actor, 'Cancel', 'Cancelled', ['Active', 'Expiring Soon', 'Expired', 'Frozen']);
    }

    public function resume(int $id): Subscription
    {
        return $this->change($id, ['Frozen'], function (Member $member, Subscription $frozen): Subscription {
            $paid = $this->subscriptions->latestPaid($member);
            $today = CarbonImmutable::today();
            $freezeDate = $frozen->created_at->setTimezone(config('app.timezone'))->startOfDay();
            $pausedDays = (int) max(0, $freezeDate->diffInDays($today));
            $end = $this->endDate($paid->end_date, $pausedDays);

            $paid = $this->subscriptions->update($paid, ['end_date' => $end, 'status' => 'Active']);
            $this->members->update($member, ['expiry_date' => $end, 'status' => 'Active']);

            return $paid;
        });
    }

    private function change(int $id, array $allowed, callable $apply): Subscription
    {
        return DB::transaction(function () use ($id, $allowed, $apply): Subscription {
            $member = $this->members->lock($this->find($id)->id_member);
            $current = $this->subscriptions->current($member);
            abort_unless($current && $current->id_sub === $id && in_array(
                MembershipDates::status($member->status, $current->end_date),
                $allowed,
                true,
            ), 409, 'err_state');

            return $apply($member, $current);
        }, 3);
    }

    private function recordEvent(int $id, int $actor, string $type, string $status, array $allowed): Subscription
    {
        return $this->change($id, $allowed, fn (Member $member, Subscription $current): Subscription => $this->record($member, [
            'id_plan' => $current->id_plan,
            'id_user' => $actor,
            'type' => $type,
            'start_date' => $current->start_date,
            'end_date' => $current->end_date,
            'amount_paid' => 0,
            'status' => $status,
        ]));
    }

    private function record(Member $member, array $attributes): Subscription
    {
        $subscription = $this->subscriptions->create($attributes + ['id_member' => $member->id_member]);
        $this->members->update($member, ['expiry_date' => $subscription->end_date, 'status' => $subscription->status]);

        return $subscription;
    }

    private function endDate(CarbonImmutable $start, int $days): CarbonImmutable
    {
        $remaining = $start->diffInDays(CarbonImmutable::parse('9999-12-31'));
        abort_if($days > $remaining, 422, 'invalid_date');

        return $start->addDays($days);
    }
}
