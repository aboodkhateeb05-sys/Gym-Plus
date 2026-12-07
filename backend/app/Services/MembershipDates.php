<?php

namespace App\Services;

use Carbon\CarbonImmutable;

final class MembershipDates
{
    public static function status(string $stored, ?CarbonImmutable $end, ?CarbonImmutable $today = null): string
    {
        if (in_array($stored, ['Frozen', 'Cancelled'], true)) {
            return $stored;
        }

        $today ??= CarbonImmutable::today();
        if ($end === null || $end->lt($today)) {
            return 'Expired';
        }

        return $end->lte($today->addDays(5)) ? 'Expiring Soon' : 'Active';
    }

    public static function renewalStart(CarbonImmutable $end, CarbonImmutable $today): CarbonImmutable
    {
        return $end->max($today);
    }
}
