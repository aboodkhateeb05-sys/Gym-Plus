<?php

namespace App\Http\Requests;

class StoreSubscriptionRequest extends MainRequest
{
    public function rules(): array
    {
        return [
            'id_member' => ['required_without:member', 'prohibits:member', 'integer', 'between:1,2147483647'],
            'member' => ['required_without:id_member', 'prohibits:id_member', 'array:name_full,phone,join_date'],
            'member.name_full' => ['required_with:member', 'string', 'min:2', 'max:100'],
            'member.phone' => ['required_with:member', 'string', 'regex:/^\\+?[0-9 -]{7,20}$/', 'max:20'],
            'member.join_date' => ['required_with:member', 'date_format:Y-m-d', 'after_or_equal:0001-01-01'],
            'id_plan' => ['required', 'integer', 'between:1,2147483647'],
            'start_date' => ['required', 'date_format:Y-m-d', 'after_or_equal:today'],
            'amount_paid' => ['sometimes', 'required', 'numeric', 'decimal:0,2', 'between:0,99999999.99'],
        ];
    }
}
