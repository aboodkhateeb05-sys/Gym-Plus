<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\MemberController;
use App\Http\Controllers\PlanController;
use App\Http\Controllers\SubscriptionController;
use App\Http\Controllers\UserController;
use App\Http\Middleware\RequireAdmin;
use Illuminate\Support\Facades\Route;

foreach (['member', 'plan', 'subscription', 'user'] as $parameter) {
    Route::pattern($parameter, '[1-9][0-9]{0,9}');
}

Route::prefix('v1')->middleware('web')->group(function (): void {
    Route::get('session', [AuthController::class, 'session']);
    Route::post('session', [AuthController::class, 'login'])->middleware('throttle:10,1');

    Route::middleware('auth')->group(function (): void {
        Route::delete('session', [AuthController::class, 'logout']);
        Route::get('dashboard', [DashboardController::class, 'show']);

        Route::apiResource('members', MemberController::class)->only(['index', 'show', 'store']);
        Route::apiResource('plans', PlanController::class)->only(['index', 'show']);
        Route::apiResource('subscriptions', SubscriptionController::class)->only(['index', 'show', 'store']);
        Route::patch('subscriptions/{subscription}/renew', [SubscriptionController::class, 'renew']);
        Route::patch('subscriptions/{subscription}/freeze', [SubscriptionController::class, 'freeze']);
        Route::patch('subscriptions/{subscription}/resume', [SubscriptionController::class, 'resume']);
        Route::delete('subscriptions/{subscription}', [SubscriptionController::class, 'cancel']);

        Route::middleware(RequireAdmin::class)->group(function (): void {
            Route::apiResource('members', MemberController::class)->only(['update', 'destroy']);
            Route::apiResource('plans', PlanController::class)->only(['store', 'update', 'destroy']);
            Route::apiResource('users', UserController::class);
        });
    });
});
