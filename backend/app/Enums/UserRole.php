<?php

namespace App\Enums;

enum UserRole: string
{
    case ADMIN = 'admin';
    case SUB_ADMIN = 'sub_admin';
    case EMPLOYEE = 'employee';
}