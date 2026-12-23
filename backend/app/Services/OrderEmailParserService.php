<?php

namespace App\Services;

use Carbon\Carbon;
use DOMDocument;
use DOMElement;
use DOMNode;
use DOMXPath;

class OrderEmailParserService
{
    public function parse(string $rawContent): array
    {
        $text = $this->htmlToStructuredText($rawContent);

        preg_match('/Nuevo pedido:\s*#?(\d+)/iu', $text, $orderMatch);

        $customer = [
            'first_name'  => $this->extractLine($text, 'Nombre'),
            'last_name'   => $this->extractLine($text, 'Apellidos'),
            'phone'       => $this->extractLine($text, 'Teléfono'),
            'email'       => $this->extractLine($text, 'Email'),
            'dni'         => $this->extractLine($text, 'DNI'),
            'address'     => $this->extractLine($text, 'Dirección'),
            'postal_code' => $this->extractLine($text, 'Código Postal'),
            'city'        => $this->extractLine($text, 'Localidad'),
            'province'    => $this->extractLine($text, 'Provincia'),
        ];

        $items = $this->extractItems($text);

        preg_match('/\bTOTAL\b[^\d\n]*([\d.,]+)\s*€/iu', $text, $totalMatch);
        $totalDeclared = isset($totalMatch[1]) ? $this->parseEuro($totalMatch[1]) : null;
        $itemsSum = round(array_sum(array_column($items, 'price')), 2);

        $dates = ['start_date' => null, 'end_date' => null, 'days' => null];
        if (preg_match('/Fechas:\s*(\d{2}\/\d{2}\/\d{4})\s*(?:->|→|-)\s*(\d{2}\/\d{2}\/\d{4})/iu', $text, $dateMatch)) {
            $start = Carbon::createFromFormat('d/m/Y', $dateMatch[1])->startOfDay();
            $end = Carbon::createFromFormat('d/m/Y', $dateMatch[2])->startOfDay();
            $dates['start_date'] = $start->toDateString();
            $dates['end_date'] = $end->toDateString();
            $dates['days'] = max(1, $start->diffInDays($end) + 1);
        }

        $notes = $this->extractLine($text, 'Otros');

        $warnings = [];
        if (empty($orderMatch[1])) {
            $warnings[] = 'No se pudo extraer el número de pedido externo.';
        }
        if (empty($items)) {
            $warnings[] = 'No se extrajeron líneas de equipo del pedido.';
        }
        if ($totalDeclared !== null && abs($totalDeclared - $itemsSum) >= 0.01) {
            $warnings[] = "Discrepancia en TOTAL: correo={$totalDeclared}€, suma_lineas={$itemsSum}€";
        }

        return [
            'external_order_number' => $orderMatch[1] ?? null,
            'customer'              => $customer,
            'items'                 => $items,
            'dates'                 => $dates,
            'total_declared'        => $totalDeclared,
            'items_sum'             => $itemsSum,
            'notes'                 => ($notes === null || $notes === '') ? null : $notes,
            'needs_review'          => !empty($warnings),
            'warnings'              => $warnings,
            'normalized_text'       => $text,
        ];
    }

    public function htmlToStructuredText(string $rawContent): string
    {
        if (!str_contains($rawContent, '<')) {
            return $this->cleanText($rawContent);
        }

        $dom = new DOMDocument('1.0', 'UTF-8');
        $prev = libxml_use_internal_errors(true);

        $wrapped = '<?xml encoding="UTF-8"><div>' . $rawContent . '</div>';
        $loaded = $dom->loadHTML($wrapped, LIBXML_HTML_NOIMPLIED | LIBXML_HTML_NODEFDTD);

        libxml_clear_errors();
        libxml_use_internal_errors($prev);

        if (!$loaded) {
            $fallback = preg_replace('/<\/(tr|p|div|h[1-6]|li|br)>/iu', "\n", $rawContent);
            $fallback = preg_replace('/<\/(td|th)>/iu', ' | ', $fallback);
            return $this->cleanText($fallback);
        }

        $xpath = new DOMXPath($dom);
        $lines = [];

        // Procesar filas de tabla manteniendo columnas en la misma línea
        foreach ($xpath->query('//tr') as $tr) {
            if (!$tr instanceof DOMElement) {
                continue;
            }
            $cells = [];
            foreach ($tr->childNodes as $child) {
                if ($child instanceof DOMElement && in_array(strtolower($child->tagName), ['td', 'th'], true)) {
                    $cellText = $this->normalizeInline($this->nodeText($child));
                    if ($cellText !== '') {
                        $cells[] = $cellText;
                    }
                }
            }
            if (!empty($cells)) {
                $lines[] = implode(' | ', $cells);
            }
        }

        // Si no había tablas (o había texto fuera de tablas), recorrer bloques principales
        $bodyText = $this->nodeText($dom->documentElement);
        $merged = !empty($lines)
            ? implode("\n", $lines) . "\n" . $bodyText
            : $bodyText;

        return $this->cleanText($merged);
    }

    private function extractItems(string $text): array
    {
        $items = [];
        $lines = preg_split("/\n+/", $text) ?: [];
        $count = count($lines);

        for ($i = 0; $i < $count; $i++) {
            $line = trim($lines[$i]);

            if (!preg_match('/^(Equipo\s+.+?)(?:\s*\|\s*([\d.,]+)\s*€)?$/iu', $line, $prodMatch)) {
                continue;
            }

            $productName = trim($prodMatch[1]);
            $rowPrice = isset($prodMatch[2]) && $prodMatch[2] !== '' ? $this->parseEuro($prodMatch[2]) : null;

            $personLine = isset($lines[$i + 1]) ? trim($lines[$i + 1]) : '';
            $specsLine  = isset($lines[$i + 2]) ? trim($lines[$i + 2]) : '';

            if (!preg_match('/Altura:\s*[^|\n]+/iu', $specsLine)) {
                continue;
            }

            // El importe suele venir en la fila del cliente (alineado a la derecha en HTML)
            $price = $rowPrice;
            if (preg_match('/^(.*?)(?:\s*\|\s*|\s+)([\d.,]+)\s*€\s*$/u', $personLine, $priceMatch)) {
                $personLine = trim($priceMatch[1]);
                $price = $this->parseEuro($priceMatch[2]);
            } elseif ($price === null && preg_match('/([\d.,]+)\s*€\s*$/u', $specsLine, $specPriceMatch)) {
                $price = $this->parseEuro($specPriceMatch[1]);
            }

            $age = null;
            $gender = null;
            $renterName = $personLine;
            if (preg_match('/^(.+?)\s*\((\d+)\s*años\)\.?\s*Sexo:\s*([^|\n]+)$/iu', $personLine, $personMatch)) {
                $renterName = trim($personMatch[1]);
                $age = (int) $personMatch[2];
                $gender = trim($personMatch[3]);
            }

            preg_match('/Altura:\s*([^|\n]+)/iu', $specsLine, $h);
            preg_match('/Peso:\s*([^|\n]+)/iu', $specsLine, $w);
            preg_match('/Pie:\s*([^|\n]+)/iu', $specsLine, $s);
            preg_match('/Nivel\s+([^|\n]+)/iu', $specsLine, $l);

            $items[] = [
                'product_name' => $productName,
                'renter_name'  => $renterName,
                'age'          => $age,
                'gender'       => $gender,
                'height'       => isset($h[1]) ? trim($h[1]) : null,
                'weight'       => isset($w[1]) ? trim($w[1]) : null,
                'shoe_size'    => isset($s[1]) ? trim($s[1]) : null,
                'level'        => isset($l[1]) ? trim($l[1]) : null,
                'price'        => $price ?? 0.0,
            ];
        }

        return $items;
    }

    private function extractLine(string $text, string $label): ?string
    {
        $pattern = '/^' . preg_quote($label, '/') . '\s*:\s*(.+)$/imu';
        if (preg_match($pattern, $text, $match)) {
            $value = preg_replace('/\s*\|\s*$/', '', trim($match[1]));
            return $value === '' ? null : $value;
        }
        return null;
    }

    private function nodeText(DOMNode $node): string
    {
        $text = '';
        foreach ($node->childNodes as $child) {
            if ($child->nodeType === XML_TEXT_NODE) {
                $text .= $child->nodeValue;
            } elseif ($child instanceof DOMElement) {
                $tag = strtolower($child->tagName);
                if ($tag === 'br') {
                    $text .= "\n";
                } elseif (in_array($tag, ['tr', 'p', 'div', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'li'], true)) {
                    $text .= $this->nodeText($child) . "\n";
                } elseif (in_array($tag, ['td', 'th'], true)) {
                    $text .= $this->nodeText($child) . ' | ';
                } else {
                    $text .= $this->nodeText($child);
                }
            }
        }
        return $text;
    }

    private function normalizeInline(string $value): string
    {
        $value = html_entity_decode($value, ENT_QUOTES | ENT_HTML5, 'UTF-8');
        $value = str_replace("\xc2\xa0", ' ', $value);
        return trim(preg_replace('/[ \t]+/', ' ', $value));
    }

    private function cleanText(string $value): string
    {
        $value = str_replace(["\r\n", "\r"], "\n", $value);
        $value = html_entity_decode(strip_tags($value), ENT_QUOTES | ENT_HTML5, 'UTF-8');
        $value = str_replace("\xc2\xa0", ' ', $value);
        $value = preg_replace('/[ \t]+/', ' ', $value);
        $value = preg_replace('/ *\n */', "\n", $value);
        $value = preg_replace('/\n{3,}/', "\n\n", $value);

        // Deduplicar líneas consecutivas idénticas tras mezclar tablas y texto
        $lines = explode("\n", trim($value));
        $deduped = [];
        foreach ($lines as $line) {
            if ($line !== '' && end($deduped) !== $line) {
                $deduped[] = $line;
            }
        }
        return implode("\n", $deduped);
    }

    private function parseEuro(string $value): float
    {
        $normalized = str_replace([' ', "\xc2\xa0"], '', $value);
        if (str_contains($normalized, ',') && str_contains($normalized, '.')) {
            $normalized = str_replace('.', '', $normalized);
            $normalized = str_replace(',', '.', $normalized);
        } elseif (str_contains($normalized, ',')) {
            $normalized = str_replace(',', '.', $normalized);
        }
        return (float) $normalized;
    }
}