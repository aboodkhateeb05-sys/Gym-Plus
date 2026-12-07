<?php

use App\Repositories\UserRepository;
use Illuminate\Support\Facades\Artisan;

Artisan::command('gympulse:create-admin {username} {name}', function (UserRepository $users): int {
    $username = trim($this->argument('username'));
    $name = trim($this->argument('name'));
    $password = $this->secret('Administrator password (8 to 72 bytes)');

    if (mb_strlen($username) < 3 || mb_strlen($username) > 60
        || mb_strlen($name) < 2 || mb_strlen($name) > 100
        || ! is_string($password) || strlen($password) < 8 || strlen($password) > 72
        || preg_match('/[[:cntrl:]]/', $password)) {
        $this->error('Invalid name, username or password.');

        return 1;
    }

    if ($users->byUsername($username)) {
        $this->error('That username is already in use.');

        return 1;
    }

    $users->create(['username' => $username, 'name_full' => $name, 'password' => $password, 'role' => 'Admin']);
    $this->info('Administrator created.');

    return 0;
})->purpose('Create an administrator account for GymPulse');
