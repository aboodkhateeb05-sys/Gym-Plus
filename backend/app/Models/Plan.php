<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Plan extends Model
{
    protected $primaryKey = 'id_plan';

    public $timestamps = false;

    protected $fillable = ['name_plan', 'duration_days', 'price_amount', 'status'];

    protected function casts(): array
    {
        return ['duration_days' => 'integer', 'price_amount' => 'decimal:2'];
    }

    public function subscriptions(): HasMany
    {
        return $this->hasMany(Subscription::class, 'id_plan');
    }
}
