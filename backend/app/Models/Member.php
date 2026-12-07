<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Member extends Model
{
    protected $primaryKey = 'id_member';

    public $timestamps = false;

    protected $fillable = ['name_full', 'phone', 'join_date', 'expiry_date', 'status'];

    protected function casts(): array
    {
        return ['join_date' => 'immutable_date', 'expiry_date' => 'immutable_date'];
    }

    public function subscriptions(): HasMany
    {
        return $this->hasMany(Subscription::class, 'id_member');
    }
}
