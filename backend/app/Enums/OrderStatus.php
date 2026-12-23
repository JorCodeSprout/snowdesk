<?php

namespace App\Enums;

enum OrderStatus: string
{
    case PENDING = 'pending';
    case DELIVERED = 'delivered';
    case PARTIAL_USE = 'partial_use';
    case POSTPONED = 'postponed';
    case NO_SHOW = 'no_show';
    case CANCELLATION_REQUESTED = 'cancellation_requested';
    case REFUNDED = 'refunded';
}