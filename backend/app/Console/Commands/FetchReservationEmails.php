<?php

namespace App\Console\Commands;

use App\Models\IncomingEmail;
use App\Models\Order;
use App\Services\AuditService;
use App\Services\OrderDraftFromEmailService;
use App\Services\OrderEmailParserService;
use App\Services\Pop3SslClient;
use Illuminate\Console\Command;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Throwable;

class FetchReservationEmails extends Command
{
    protected $signature = 'snowdesk:fetch-emails
        {--limit=25 : Máximo de correos a inspeccionar/procesar en esta ejecución}
        {--dry-run : Descarga y parsea sin escribir en BD ni alterar el buzón}';

    protected $description = 'Descarga correos de reservas por POP3/SSL, los parsea y crea borradores de pedidos en SnowDesk';

    public function handle(
        OrderEmailParserService $parser,
        OrderDraftFromEmailService $draftService,
        AuditService $auditService
    ): int {
        $config = config('services.inbound_mail', []);
        $host = (string) ($config['host'] ?? '');
        $port = (int) ($config['port'] ?? 995);
        $username = (string) ($config['username'] ?? '');
        $password = (string) ($config['password'] ?? '');
        $validateCert = (bool) ($config['validate_cert'] ?? true);

        if ($host === '' || $username === '' || $password === '') {
            $this->error('Faltan credenciales en config("services.inbound_mail") (MAIL_INBOUND_HOST, MAIL_INBOUND_USERNAME, MAIL_INBOUND_PASSWORD).');

            return self::FAILURE;
        }

        $limit = max(1, (int) $this->option('limit'));
        $dryRun = (bool) $this->option('dry-run');

        $this->info(sprintf(
            'Conectando a %s:%d (%s) | limit=%d | dry-run=%s',
            $host,
            $port,
            $username,
            $limit,
            $dryRun ? 'true' : 'false'
        ));

        $client = new Pop3SslClient();
        $stats = [
            'fetched' => 0,
            'skipped_duplicate' => 0,
            'parsed' => 0,
            'drafted' => 0,
            'errors' => 0,
        ];

        try {
            $this->connectAndLogin($client, $host, $port, $username, $password, $validateCert);
            $messages = $this->fetchMessages($client, $limit);

            foreach ($messages as $rawMessage) {
                $stats['fetched']++;

                try {
                    $normalized = $this->normalizeRawMessage($rawMessage);
                    $hash = $normalized['hash'];

                    if (IncomingEmail::query()->where('message_id_hash', $hash)->exists()) {
                        $stats['skipped_duplicate']++;
                        $this->line("  - [dup] {$normalized['subject']} ({$hash})");
                        continue;
                    }

                    $parsedData = $this->parseEmail($parser, $normalized);
                    $stats['parsed']++;

                    if ($dryRun) {
                        $this->line(sprintf(
                            '  - [dry-run] %s | from=%s | hash=%s',
                            $normalized['subject'] ?: '(sin asunto)',
                            $normalized['from'] ?: '(desconocido)',
                            substr($hash, 0, 12)
                        ));
                        continue;
                    }

                    DB::transaction(function () use (
                        $normalized,
                        $parsedData,
                        $draftService,
                        $auditService,
                        &$stats
                    ): void {
                        /** @var IncomingEmail $incoming */
                        $incoming = IncomingEmail::query()->create([
                            'message_id_hash' => $normalized['hash'],
                            'from_address' => $normalized['from'],
                            'subject' => $normalized['subject'],
                            'received_at' => $normalized['date'],
                            'raw_headers' => $normalized['headers'],
                            'body_text' => $normalized['text'],
                            'body_html' => $normalized['html'],
                            'parsed_payload' => is_array($parsedData) ? $parsedData : ['raw' => $parsedData],
                            'status' => 'parsed',
                        ]);

                        $parsedArray = is_array($parsedData) ? $parsedData : null;
                        $order = $this->createOrderDraft($draftService, $incoming, $parsedArray);

                        if (is_object($order) && isset($order->id)) {
                            $incoming->forceFill([
                                'status' => 'processed',
                            ])->save();
                        }

                        $stats['drafted']++;

                        $this->recordAudit($auditService, $incoming, $order);
                    });

                    $this->info("  + [ok] Procesado: {$normalized['subject']}");
                } catch (Throwable $e) {
                    $stats['errors']++;
                    Log::error('Error procesando correo entrante de reserva', [
                        'error' => $e->getMessage(),
                        'dry_run' => $dryRun,
                    ]);
                    $this->warn("  ! [error] {$e->getMessage()}");
                }
            }
        } catch (Throwable $e) {
            Log::error('Fallo de conexión/lectura POP3 en snowdesk:fetch-emails', [
                'host' => $host,
                'port' => $port,
                'error' => $e->getMessage(),
            ]);
            $this->error("Error POP3: {$e->getMessage()}");

            return self::FAILURE;
        } finally {
            $this->disconnectSafely($client);
        }

        $this->newLine();
        $this->table(
            ['Leídos', 'Duplicados', 'Parseados', 'Borradores', 'Errores'],
            [[
                $stats['fetched'],
                $stats['skipped_duplicate'],
                $stats['parsed'],
                $stats['drafted'],
                $stats['errors'],
            ]]
        );

        return $stats['errors'] > 0 && $stats['drafted'] === 0
            ? self::FAILURE
            : self::SUCCESS;
    }

    private function connectAndLogin(
        Pop3SslClient $client,
        string $host,
        int $port,
        string $username,
        string $password,
        bool $validateCert
    ): void {
        $client->connect($host, $port, $username, $password, $validateCert);
    }

    /**
     * @return array<int, mixed>
     */
    private function fetchMessages(Pop3SslClient $client, int $limit): array
    {
        if (method_exists($client, 'fetchMessages')) {
            return (array) $client->fetchMessages($limit);
        }
        if (method_exists($client, 'getMessages')) {
            return (array) $client->getMessages($limit);
        }

        $count = method_exists($client, 'stat') ? (int) ($client->stat()['count'] ?? 0) : 0;
        $max = min($count, $limit);
        $messages = [];

        for ($i = 1; $i <= $max; $i++) {
            if (method_exists($client, 'retr')) {
                $messages[] = $client->retr($i);
            }
        }

        return $messages;
    }

    private function disconnectSafely(Pop3SslClient $client): void
    {
        try {
            if (method_exists($client, 'quit')) {
                $client->quit();
            } elseif (method_exists($client, 'disconnect')) {
                $client->disconnect();
            }
        } catch (Throwable) {
            // Ignorar errores al cerrar socket ya caído
        }
    }

    /**
     * @param  mixed  $rawMessage
     * @return array<string, mixed>
     */
    private function normalizeRawMessage($rawMessage): array
    {
        if (is_array($rawMessage)) {
            $rawSource = (string) ($rawMessage['raw'] ?? $rawMessage['body'] ?? json_encode($rawMessage));
            $headers = (string) ($rawMessage['headers'] ?? '');
            $html = (string) ($rawMessage['html'] ?? $rawMessage['body_html'] ?? '');
            $text = (string) ($rawMessage['text'] ?? $rawMessage['body_text'] ?? '');
            if ($text === '') {
                $text = $html !== '' ? $this->htmlToText($html) : $rawSource;
            }
            $from = (string) ($rawMessage['from'] ?? '');
            $subject = (string) ($rawMessage['subject'] ?? '');
            $date = $this->parseDate($rawMessage['date'] ?? null);
            $messageId = (string) ($rawMessage['message_id'] ?? '');
        } else {
            $rawSource = (string) $rawMessage;
            [$headers, $body] = $this->splitHeadersAndBody($rawSource);
            $from = $this->extractHeader($headers, 'From');
            $subject = $this->extractHeader($headers, 'Subject');
            $messageId = $this->extractHeader($headers, 'Message-ID');
            $date = $this->parseDate($this->extractHeader($headers, 'Date'));
            $isHtml = str_contains(strtolower($body), '<html') || str_contains(strtolower($body), '<table');
            $html = $isHtml ? $body : '';
            $text = $isHtml ? $this->htmlToText($body) : trim($body);
        }

        $dateFingerprint = $date instanceof Carbon ? $date->toIso8601String() : (string) $date;
        $bodyFingerprint = $html !== '' ? $html : $text;
        $fingerprint = $messageId !== ''
            ? strtolower(trim($messageId))
            : sha1(strtolower(trim($from)) . '|' . trim($subject) . '|' . $dateFingerprint . '|' . substr($bodyFingerprint, 0, 4096));

        return [
            'hash' => hash('sha256', $fingerprint),
            'from' => $from,
            'subject' => $subject,
            'date' => $date,
            'headers' => $headers,
            'text' => $text,
            'html' => $html,
            'raw' => $rawSource,
        ];
    }

    private function htmlToText(string $html): string
    {
        $decoded = html_entity_decode(strip_tags($html), ENT_QUOTES | ENT_HTML5, 'UTF-8');

        return trim((string) preg_replace('/[ \t]+/', ' ', $decoded));
    }

    private function parseDate(mixed $value): Carbon
    {
        if ($value instanceof Carbon) {
            return $value;
        }
        if (is_string($value) && trim($value) !== '') {
            try {
                return Carbon::parse($value);
            } catch (Throwable) {
                // Fallback a now() si la cabecera Date viene malformada
            }
        }

        return now();
    }

    /**
     * @return array{0: string, 1: string}
     */
    private function splitHeadersAndBody(string $raw): array
    {
        $parts = preg_split("/\r?\n\r?\n/", $raw, 2);

        return [$parts[0] ?? '', $parts[1] ?? ''];
    }

    private function extractHeader(string $headers, string $name): string
    {
        if (preg_match('/^' . preg_quote($name, '/') . ':\s*(.+)$/mi', $headers, $matches)) {
            $value = trim($matches[1]);
            if (function_exists('iconv_mime_decode')) {
                $decoded = @iconv_mime_decode($value, ICONV_MIME_DECODE_CONTINUE_ON_ERROR, 'UTF-8');
                if (is_string($decoded) && $decoded !== '') {
                    return $decoded;
                }
            }

            return $value;
        }

        return '';
    }

    /**
     * @param  array<string, mixed>  $normalized
     * @return mixed
     */
    private function parseEmail(OrderEmailParserService $parser, array $normalized)
    {
        $content = $normalized['html'] !== ''
            ? $normalized['html']
            : ($normalized['text'] !== '' ? $normalized['text'] : (string) ($normalized['raw'] ?? ''));

        if (method_exists($parser, 'parse')) {
            return $parser->parse($content);
        }
        if (method_exists($parser, 'parseEmail')) {
            return $parser->parseEmail($normalized);
        }

        return $normalized;
    }

    /**
     * @param  array<string, mixed>|null  $parsedData
     */
    private function createOrderDraft(
        OrderDraftFromEmailService $draftService,
        IncomingEmail $incoming,
        ?array $parsedData = null
    ): mixed {
        return $draftService->createDraft($incoming);
    }

    private function recordAudit(AuditService $auditService, IncomingEmail $incoming, mixed $order): void
    {
        if (! method_exists($auditService, 'record')) {
            return;
        }

        $orderId = is_object($order) && isset($order->id) ? (int) $order->id : null;

        Log::info('Auditoría correo entrante procesado', [
            'incoming_email_id' => $incoming->id,
            'message_id_hash' => $incoming->message_id_hash,
            'order_id' => $orderId,
        ]);

        $auditService->record(
            'email_order_draft_created',
            null,
            Order::class,
            $orderId,
            [
                'source' => 'scheduler',
                'incoming_email_id' => $incoming->id,
                'message_id_hash' => $incoming->message_id_hash,
            ]
        );
    }
}