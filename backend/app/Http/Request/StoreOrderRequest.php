<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreOrderRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    public function rules(): array
    {
        return [
            'order_number' => ['required', 'string', 'max:50', 'unique:orders,order_number'],
            'client_name' => ['required', 'string', 'min:2', 'max:255'],
            'start_date' => ['required', 'date'],
            'end_date' => ['required', 'date', 'after_or_equal:start_date'],
            'created_at_real' => ['nullable', 'date'],
            'total_paid_cents' => ['required', 'integer', 'min:0'],
            'general_notes' => ['nullable', 'string', 'max:2000'],
            'is_simulation' => ['nullable', 'boolean'],
            'persons' => ['required', 'array', 'min:1', 'max:20'],
            'persons.*.person_identifier' => ['required', 'string', 'regex:/^P([1-9]|1[0-9]|20)$/'],
            'persons.*.gamma' => ['required', 'string', 'in:media,alta,infantil,snowboard'],
            'persons.*.equipment_type' => ['required', 'string', 'max:100'],
            'persons.*.days_reserved' => ['required', 'integer', 'min:1', 'max:31'],
            'persons.*.days_used' => ['nullable', 'integer', 'min:0'],
            'persons.*.days_postponed' => ['nullable', 'integer', 'min:0'],
            'persons.*.days_to_refund' => ['nullable', 'integer', 'min:0'],
            'persons.*.has_helmet' => ['required', 'boolean'],
            'persons.*.has_locker' => ['required', 'boolean'],
            'persons.*.individual_notes' => ['nullable', 'string', 'max:1000'],
        ];
    }
}