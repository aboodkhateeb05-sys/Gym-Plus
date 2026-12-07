<?php

namespace Tests\Unit;

use App\Services\MembershipDates;
use Carbon\CarbonImmutable;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;

class MembershipDatesTest extends TestCase
{
    #[DataProvider('statusCases')]
    public function test_status_uses_inclusive_five_day_window(string $stored, ?int $days, string $expected): void
    {
        $today = CarbonImmutable::parse('2026-12-05', 'Asia/Amman');
        $end = $days === null ? null : $today->addDays($days);

        self::assertSame($expected, MembershipDates::status($stored, $end, $today));
    }

    public static function statusCases(): array
    {
        return [
            'without subscription' => ['Expired', null, 'Expired'],
            'already expired' => ['Active', -1, 'Expired'],
            'today' => ['Active', 0, 'Expiring Soon'],
            'five days' => ['Active', 5, 'Expiring Soon'],
            'six days' => ['Active', 6, 'Active'],
            'frozen' => ['Frozen', -1, 'Frozen'],
            'cancelled' => ['Cancelled', 6, 'Cancelled'],
        ];
    }

    public function test_renewal_starts_at_current_end_or_today(): void
    {
        $today = CarbonImmutable::parse('2026-12-05');
        self::assertEquals($today, MembershipDates::renewalStart($today->subDay(), $today));
        self::assertEquals($today->addDay(), MembershipDates::renewalStart($today->addDay(), $today));
    }
}
