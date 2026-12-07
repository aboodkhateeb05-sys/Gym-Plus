<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;

class User extends Authenticatable
{
    protected $primaryKey = 'id_user';

    public $timestamps = false;

    protected $fillable = ['name_full', 'username', 'password', 'role'];

    protected $hidden = ['password'];

    protected function casts(): array
    {
        return ['password' => 'hashed'];
    }

    public function subscriptions(): HasMany
    {
        return $this->hasMany(Subscription::class, 'id_user');
    }
}
