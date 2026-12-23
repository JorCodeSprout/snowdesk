<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreEmployeeRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->canManageUsers() ?? false;
    }

    protected function prepareForValidation(): void
    {
        if ($this->has('employee_code')) {
            $this->merge([
                'employee_code' => strtoupper(trim((string) $this->input('employee_code'))),
            ]);
        }
    }

    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'min:2', 'max:120'],
            'employee_code' => ['required', 'string', 'regex:/^S\d{2,4}$/', 'unique:users,employee_code'],
            'password' => ['required', 'string', 'min:8', 'max:128'],
        ];
    }

    public function messages(): array
    {
        return [
            'employee_code.regex' => 'El código de empleado debe seguir el formato S + 2 a 4 dígitos (ej. S12, S123, S1234).',
            'employee_code.unique' => 'Ya existe un empleado con ese código.',
        ];
    }
}