<?php

namespace App\Services;

use App\Models\Order;
use App\Models\OrderPerson;
use App\Models\PricingMatrix;
use Illuminate\Validation\ValidationException;

class RefundCalculatorService
{
    public function calculateOrderBreakdown(Order $order): array
    {
        $order->loadMissing('persons');

        $rates = PricingMatrix::query()
            ->get()
            ->groupBy('category_key')
            ->map(fn ($items) => $items->pluck('price_cents', 'days'));

        $lines = [];
        $totalPaidCents = 0;
        $totalConsumedCents = 0;
        $totalRefundedCents = 0;

        foreach ($order->persons as $person) {
            $line = $this->calculatePersonLine($person, $rates->toArray());
            $lines[] = $line;

            $totalPaidCents += $line['paid_cents'];
            $totalConsumedCents += $line['consumed_cents'];
            $totalRefundedCents += $line['refund_cents'];
        }

        return [
            'order_id' => $order->id,
            'order_number' => $order->order_number,
            'lines' => $lines,
            'total_paid_cents' => $totalPaidCents,
            'total_consumed_cents' => $totalConsumedCents,
            'total_refunded_cents' => $totalRefundedCents,
        ];
    }

    private function calculatePersonLine(OrderPerson $person, array $rates): array
    {
        $categoryKey = $person->equipment_type;
        $categoryRates = $rates[$categoryKey] ?? null;

        if (! $categoryRates) {
            throw ValidationException::withMessages([
                'equipment_type' => ["No existe tarifa oficial configurada para '{$categoryKey}' ({$person->person_identifier})."],
            ]);
        }

        $paidCents = $this->lookupCumulativePrice($categoryRates, $person->days_reserved, $person->person_identifier);

        $effectiveUsedDays = max(0, $person->days_used - $person->days_postponed);
        $consumedCents = $effectiveUsedDays > 0
            ? $this->lookupCumulativePrice($categoryRates, min($effectiveUsedDays, $person->days_reserved), $person->person_identifier)
            : 0;

        $refundCents = max(0, $paidCents - $consumedCents);

        return [
            'person_id' => $person->id,
            'person_identifier' => $person->person_identifier,
            'gamma' => $person->gamma,
            'equipment_type' => $categoryKey,
            'days_reserved' => $person->days_reserved,
            'days_used' => $person->days_used,
            'days_postponed' => $person->days_postponed,
            'days_to_refund' => $person->days_to_refund,
            'has_helmet' => $person->has_helmet,
            'paid_cents' => $paidCents,
            'consumed_cents' => $consumedCents,
            'refund_cents' => $refundCents,
        ];
    }

    private function lookupCumulativePrice(array $categoryRates, int $days, string $personIdentifier): int
    {
        if ($days === 0) {
            return 0;
        }

        if (isset($categoryRates[$days])) {
            return (int) $categoryRates[$days];
        }

        throw ValidationException::withMessages([
            'days' => ["Falta tarifa acumulada para {$days} días en {$personIdentifier}."],
        ]);
    }
}