<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class SnowDeskUsersSeeder extends Seeder
{
    public function run(): void
    {
        // Admin: no crea otro si ya existe un admin o si el correo ya está en uso.
        // Así nunca se sobrescribe ni el correo ni la contraseña que haya configurado en producción.
        $adminEmail = env('SNOWDESK_ADMIN_EMAIL', 'elena@snowdesk.local');
        $adminPassword = env('SNOWDESK_ADMIN_PASSWORD', 'ChangeMeAdmin123!');

        if (! User::where('role', 'admin')->exists() && ! User::where('email', $adminEmail)->exists()) {
            User::create([
                'name' => 'Elena',
                'email' => $adminEmail,
                'employee_code' => null,
                'role' => 'admin',
                'is_active' => true,
                'password' => Hash::make($adminPassword),
            ]);
        }

        // Sub-admin y empleados: se identifican por employee_code y no tienen correo.
        // firstOrCreate evita tocar cuentas/contraseñas ya existentes.
        $staff = [
            [
                'employee_code' => 'SUB-001',
                'name' => 'Subadmin Principal',
                'role' => 'sub_admin',
                'password' => env('SNOWDESK_SUBADMIN_PASSWORD', 'ChangeMeSub123!'),
            ],
            [
                'employee_code' => 'EMP-001',
                'name' => 'Empleado Mostrador 1',
                'role' => 'employee',
                'password' => env('SNOWDESK_EMPLOYEE_PASSWORD', 'ChangeMeEmp123!'),
            ],
        ];

        foreach ($staff as $member) {
            User::firstOrCreate(
                ['employee_code' => $member['employee_code']],
                [
                    'name' => $member['name'],
                    'email' => null,
                    'role' => $member['role'],
                    'is_active' => true,
                    'password' => Hash::make($member['password']),
                ]
            );
        }
    }
}