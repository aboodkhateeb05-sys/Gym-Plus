<?php

namespace Tests\Feature;

use App\Models\Member;
use App\Models\Plan;
use App\Models\Subscription;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Foundation\Testing\DatabaseTransactions;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class GymPulseMvpTest extends TestCase
{
    use DatabaseTransactions;

    private const API = '/api/v1/';

    private User $admin;

    private User $receptionist;

    protected function setUp(): void
    {
        parent::setUp();

        $this->admin = User::query()->create([
            'name_full' => 'MVP Admin',
            'username' => 'mvp_admin',
            'password' => 'TestPassword123!',
            'role' => 'Admin',
        ]);

        $this->receptionist = User::query()->create([
            'name_full' => 'MVP Reception',
            'username' => 'mvp_reception',
            'password' => 'DeskPassword123!',
            'role' => 'User',
        ]);
    }

    protected function connectionsToTransact(): array
    {
        $database = DB::connection()->getDatabaseName();
        $this->assertSame('pgsql', DB::connection()->getDriverName());
        $this->assertStringEndsWith('_test', $database, 'Run against a dedicated PostgreSQL test database.');

        return [config('database.default')];
    }

    public function test_console_creates_an_administrator_with_a_hashed_password(): void
    {
        $this->artisan('gympulse:create-admin', ['username' => 'first_admin', 'name' => 'First Admin'])
            ->expectsQuestion('Administrator password (8 to 72 bytes)', 'NewConsolePassword123!')
            ->expectsOutput('Administrator created.')
            ->assertSuccessful();

        $account = User::query()->where('username', 'first_admin')->firstOrFail();
        $this->assertSame('Admin', $account->role);
        $this->assertTrue(Hash::check('NewConsolePassword123!', $account->password));
    }

    public function test_authentication_and_reception_permissions(): void
    {
        $this->getJson(self::API.'dashboard')->assertUnauthorized();
        $this->getJson(self::API.'session')->assertOk()->assertJsonPath('data.message', 'guest');
        $this->postJson(self::API.'session', ['username' => 'mvp_reception', 'password' => 'incorrect'])->assertUnauthorized();
        $this->postJson(self::API.'session', ['username' => 'MVP_RECEPTION', 'password' => 'DeskPassword123!'])
            ->assertOk()->assertJsonPath('data.role', 'User')->assertJsonMissingPath('data.password');
        $this->getJson(self::API.'users')->assertForbidden();
        $this->postJson(self::API.'plans', [])->assertForbidden();
        $this->patchJson(self::API.'plans/1', ['price_amount' => 1])->assertForbidden();
        $this->getJson(self::API.'dashboard')->assertOk()->assertJsonPath('data.summary', null);
        $this->deleteJson(self::API.'session')->assertOk();
        $this->getJson(self::API.'members')->assertUnauthorized();
    }

    public function test_plaintext_employee_password_requires_reset_before_login(): void
    {
        DB::table('users')->where('id_user', $this->receptionist->id_user)
            ->update(['password' => 'ImportedPlaintext123!']);

        $credentials = ['username' => $this->receptionist->username];
        $this->postJson(self::API.'session', $credentials + ['password' => 'ImportedPlaintext123!'])
            ->assertUnauthorized()->assertJsonPath('message', 'err_invalid');

        $this->actingAs($this->admin);
        $this->patchJson(self::API.'users/'.$this->receptionist->id_user, ['password' => 'ResetPassword123!'])
            ->assertOk()->assertJsonMissingPath('data.password');
        $this->deleteJson(self::API.'session')->assertOk();

        $this->postJson(self::API.'session', $credentials + ['password' => 'ImportedPlaintext123!'])
            ->assertUnauthorized();
        $this->postJson(self::API.'session', $credentials + ['password' => 'ResetPassword123!'])
            ->assertOk()->assertJsonPath('data.id_user', $this->receptionist->id_user);
    }

    public function test_admin_manages_users_plans_and_members(): void
    {
        $this->actingAs($this->admin);
        $id = $this->postJson(self::API.'users', [
            'name_full' => 'New Reception',
            'username' => 'new_desk',
            'password' => 'NewPassword123!',
            'role' => 'User',
        ])->assertCreated()->assertJsonMissingPath('data.password')->json('data.id_user');
        $this->assertTrue(Hash::check('NewPassword123!', User::findOrFail($id)->password));
        $this->getJson(self::API.'users/'.$id)->assertOk();
        $this->patchJson(self::API.'users/'.$id, ['username' => 'MVP_ADMIN'])->assertConflict();
        $this->patchJson(self::API.'users/'.$id, ['name_full' => 'Edited Reception'])->assertOk();
        $this->deleteJson(self::API.'users/'.$id)->assertOk();
        $this->deleteJson(self::API.'users/'.$this->admin->id_user)->assertConflict();

        $plan = $this->createPlanThroughApi();
        $this->patchJson(self::API.'plans/'.$plan, ['price_amount' => '-1'])->assertUnprocessable();
        $this->patchJson(self::API.'plans/'.$plan, ['status' => 'Inactive'])->assertOk()->assertJsonPath('data.status', 'Inactive');
        $this->getJson(self::API.'plans/'.$plan)->assertOk();
        $this->deleteJson(self::API.'plans/'.$plan)->assertOk();
        $this->getJson(self::API.'plans/'.$plan)->assertNotFound();

        $member = $this->createMemberThroughApi();
        $this->patchJson(self::API.'members/'.$member, ['name_full' => 'Edited Member'])->assertOk();
        $this->getJson(self::API.'members/'.$member)->assertOk()->assertJsonPath('data.expiry_date', null);
        $this->getJson(self::API.'members?q=edited')->assertOk()->assertJsonPath('data.0.id_member', $member);
        $this->getJson(self::API.'members?q='.$member)->assertOk()->assertJsonPath('data.0.id_member', $member);
        $this->getJson(self::API.'members?q=0790000000')->assertOk()->assertJsonPath('data.0.id_member', $member);
        $this->getJson(self::API.'members?q=%25')->assertOk()->assertJsonCount(0, 'data');
        $this->deleteJson(self::API.'members/'.$member)->assertOk();
    }

    public function test_subscription_lifecycle_preserves_history_and_revenue(): void
    {
        $this->actingAs($this->admin);
        $plan = $this->createPlanThroughApi();
        $member = $this->createMemberThroughApi();
        $start = CarbonImmutable::today();
        $input = ['id_member' => $member, 'id_plan' => $plan, 'start_date' => $start->toDateString()];
        $id = $this->postJson(self::API.'subscriptions', $input)->assertCreated()
            ->assertJsonPath('data.end_date', $start->addDays(6)->toDateString())->json('data.id_sub');
        $this->postJson(self::API.'subscriptions', $input)->assertConflict()->assertJsonPath('message', 'err_dup_sub');
        $this->getJson(self::API.'subscriptions/'.$id)->assertOk()->assertJsonPath('data.status', 'Active');
        $this->deleteJson(self::API.'members/'.$member)->assertConflict();
        $this->deleteJson(self::API.'plans/'.$plan)->assertConflict();

        $freezeId = $this->patchJson(self::API.'subscriptions/'.$id.'/freeze')->assertOk()
            ->assertJsonPath('data.type', 'Freeze')->assertJsonPath('data.amount_paid', '0.00')
            ->json('data.id_sub');
        $this->patchJson(self::API.'subscriptions/'.$id.'/renew')->assertConflict();
        Subscription::query()->whereKey($freezeId)->update(['created_at' => $start->subDays(2)->addHours(12)]);
        $this->patchJson(self::API.'subscriptions/'.$freezeId.'/resume')->assertOk()
            ->assertJsonPath('data.id_sub', $id)
            ->assertJsonPath('data.end_date', $start->addDays(8)->toDateString());
        $this->patchJson(self::API.'subscriptions/'.$freezeId.'/resume')->assertConflict();

        $renewal = $this->patchJson(self::API.'subscriptions/'.$id.'/renew')->assertOk()
            ->assertJsonPath('data.type', 'Renewal')
            ->assertJsonPath('data.start_date', $start->addDays(8)->toDateString())
            ->json('data.id_sub');
        $cancel = $this->deleteJson(self::API.'subscriptions/'.$renewal)->assertOk()
            ->assertJsonPath('data.type', 'Cancel')->assertJsonPath('data.status', 'Cancelled')
            ->json('data.id_sub');
        $this->getJson(self::API.'dashboard')->assertOk()
            ->assertJsonPath('data.current_subscriptions.'.$member, $cancel)
            ->assertJsonPath('data.summary.revenue', 50)
            ->assertJsonPath('data.summary.counts.Cancelled', 1);
        $this->assertDatabaseCount('subscriptions', 4);
    }

    public function test_new_member_and_subscription_are_atomic_and_invalid_inputs_are_rejected(): void
    {
        $this->actingAs($this->receptionist);
        $plan = Plan::query()->create(['name_plan' => 'Unavailable', 'duration_days' => 6, 'price_amount' => 25, 'status' => 'Inactive']);
        $today = CarbonImmutable::today()->toDateString();
        $body = [
            'member' => ['name_full' => 'Atomic Member', 'phone' => '0790000000', 'join_date' => $today],
            'id_plan' => $plan->id_plan,
            'start_date' => $today,
        ];
        $this->getJson(self::API.'plans')->assertJsonCount(0, 'data');
        $this->postJson(self::API.'subscriptions', $body)->assertConflict();
        $this->assertDatabaseMissing('members', ['name_full' => 'Atomic Member']);
        $plan->update(['status' => 'Active']);
        $this->postJson(self::API.'subscriptions', $body + ['amount_paid' => '-5'])->assertUnprocessable();
        $this->postJson(self::API.'subscriptions', array_replace($body, ['start_date' => '2000-01-01']))->assertUnprocessable();
        $this->postJson(self::API.'subscriptions', $body)->assertCreated();
        $this->assertDatabaseHas('members', ['name_full' => 'Atomic Member', 'status' => 'Active']);
    }

    public function test_alert_boundaries_and_renewal_of_an_expired_subscription(): void
    {
        $this->actingAs($this->admin);
        $plan = $this->createPlanThroughApi();
        $today = CarbonImmutable::today();
        foreach ([-1 => 'Expired', 0 => 'Expiring Soon', 5 => 'Expiring Soon', 6 => 'Active'] as $days => $expected) {
            $member = Member::query()->create([
                'name_full' => 'Alert '.$days, 'phone' => '0790000000', 'join_date' => $today->subDays(30), 'expiry_date' => $today->addDays($days), 'status' => 'Active',
            ]);
            $subscription = Subscription::query()->create([
                'id_member' => $member->id_member, 'id_plan' => $plan, 'id_user' => $this->admin->id_user,
                'type' => 'New', 'start_date' => $today->subDays(7), 'end_date' => $today->addDays($days), 'amount_paid' => 25, 'status' => 'Active',
            ]);
            $this->getJson(self::API.'members/'.$member->id_member)->assertJsonPath('data.status', $expected);
            if ($days === -1) {
                $this->patchJson(self::API.'subscriptions/'.$subscription->id_sub.'/renew')->assertOk()
                    ->assertJsonPath('data.start_date', $today->toDateString());
            }
        }
    }

    private function createPlanThroughApi(): int
    {
        return $this->postJson(self::API.'plans', [
            'name_plan' => 'Six days', 'duration_days' => 6, 'price_amount' => '25.00',
        ])->assertCreated()->json('data.id_plan');
    }

    private function createMemberThroughApi(): int
    {
        return $this->postJson(self::API.'members', [
            'name_full' => 'Test Member', 'phone' => '0790000000', 'join_date' => CarbonImmutable::today()->toDateString(),
        ])->assertCreated()->json('data.id_member');
    }
}
