<?php

namespace App\Services;

use App\Enums\OrderStatus;
use App\Models\IncomingEmail;
use App\Models\Order;
use Illuminate\Support\Facades\DB;
use RuntimeException;

class OrderDraftFromEmailService
{
    public function __construct(
        private readonly OrderEmailParserService $parser
    ) {}

    public function createDraft(IncomingEmail $email): Order
    {
        $parsed = $this->parser->parse((string) $email->body_text);

        return DB::transaction(function () use ($email, $parsed) {
            $orderNumber = $parsed['external_order_number'];
            if (!$orderNumber) {
                throw new RuntimeException('No se pudo extraer order_number del correo.');
            }

            $customer = $parsed['customer'];
            $clientName = trim(($customer['first_name'] ?? '') . ' ' . ($customer['last_name'] ?? ''));

            $totalEuros = $parsed['total_declared'] ?? $parsed['items_sum'];
            $totalPaidCents = (int) round($totalEuros * 100);

            $notesParts = array_filter([
                $parsed['notes'],
                $customer['phone'] ? "Tel: {$customer['phone']}" : null,
                $customer['email'] ? "Email: {$customer['email']}" : null,
                $customer['dni'] ? "DNI: {$customer['dni']}" : null,
                ...($parsed['warnings'] ?? []),
            ]);

            $order = Order::updateOrCreate(
                ['order_number' => $orderNumber],
                [
                    'client_name' => $clientName !== '' ? $clientName : 'Cliente sin nombre',
                    'start_date' => $parsed['dates']['start_date'],
                    'end_date' => $parsed['dates']['end_date'],
                    'status' => OrderStatus::PENDING,
                    'created_at_real' => $email->received_at ?? now(),
                    'total_paid_cents' => $totalPaidCents,
                    'total_consumed_cents' => 0,
                    'total_refunded_cents' => 0,
                    'general_notes' => !empty($notesParts) ? implode(' | ', $notesParts) : null,
                    'is_simulation' => false,
                ]
            );

            $daysReserved = $parsed['dates']['days'] ?? 1;

            $order->persons()->delete();

            foreach ($parsed['items'] as $item) {
                $product = (string) ($item['product_name'] ?? '');
                $gamma = $this->detectGamma($product);
                $equipmentType = $this->detectEquipmentType($product);
                $priceCents = (int) round(($item['price'] ?? 0) * 100);

                $metaNotes = implode(' | ', array_filter([
                    isset($item['age']) ? "{$item['age']} años" : null,
                    $item['gender'] ?? null,
                    isset($item['height']) ? "Altura: {$item['height']}" : null,
                    isset($item['weight']) ? "Peso: {$item['weight']}" : null,
                    isset($item['shoe_size']) ? "Pie: {$item['shoe_size']}" : null,
                    isset($item['level']) ? "Nivel: {$item['level']}" : null,
                    $priceCents > 0 ? "Importe línea: " . number_format($priceCents / 100, 2, ',', '.') . ' €' : null,
                ]));

                $order->persons()->create([
                    'person_identifier' => $item['renter_name'] ?? $clientName,
                    'gamma' => $gamma,
                    'equipment_type' => $equipmentType,
                    'days_reserved' => $daysReserved,
                    'days_used' => 0,
                    'days_postponed' => 0,
                    'days_to_refund' => 0,
                    'has_helmet' => str_contains(mb_strtolower($product), 'casco'),
                    'has_locker' => str_contains(mb_strtolower($product), 'taquilla'),
                    'individual_notes' => $metaNotes !== '' ? $metaNotes : null,
                ]);
            }

            return $order;
        });
    }

    private function detectGamma(string $product): ?string
    {
        $text = mb_strtolower($product);
        if (str_contains($text, 'gama media')) {
            return 'media';
        }
        if (str_contains($text, 'gama alta') || str_contains($text, 'vip')) {
            return 'alta';
        }
        if (str_contains($text, 'básica') || str_contains($text, 'basica')) {
            return 'basica';
        }
        return null;
    }

    private function detectEquipmentType(string $product): string
    {
        $text = mb_strtolower($product);
        if (str_contains($text, 'snowboard') || str_contains($text, 'snow')) {
            return 'snowboard';
        }
        if (str_contains($text, 'esquí') || str_contains($text, 'esqui') || str_contains($text, 'ski')) {
            return 'ski';
        }
        return 'other';
    }
}