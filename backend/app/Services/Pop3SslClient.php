<?php

namespace App\Services;

use RuntimeException;

class Pop3SslClient
{
    private $socket = null;

    public function connect(string $host, int $port, string $username, string $password, bool $validateCert = true, int $timeout = 20): void
    {
        $context = stream_context_create([
            'ssl' => [
                'verify_peer' => $validateCert,
                'verify_peer_name' => $validateCert,
                'allow_self_signed' => !$validateCert,
            ],
        ]);

        $uri = sprintf('ssl://%s:%d', $host, $port);
        $socket = @stream_socket_client($uri, $errno, $errstr, $timeout, STREAM_CLIENT_CONNECT, $context);

        if (!$socket) {
            throw new RuntimeException("Error conectando a POP3 {$uri}: {$errstr} ({$errno})");
        }

        stream_set_timeout($socket, $timeout);
        $this->socket = $socket;

        $this->assertOk($this->readLine(), 'greeting');
        $this->command("USER {$username}");
        $this->command("PASS {$password}");
    }

    public function messageCount(): int
    {
        $response = $this->command('STAT');
        if (preg_match('/^\+OK\s+(\d+)/', $response, $m)) {
            return (int) $m[1];
        }
        return 0;
    }

    public function fetchMessage(int $index): string
    {
        $this->write("RETR {$index}");
        $firstLine = $this->readLine();
        $this->assertOk($firstLine, "RETR {$index}");

        $lines = [];
        while (($line = fgets($this->socket, 8192)) !== false) {
            $trimmed = rtrim($line, "\r\n");
            if ($trimmed === '.') {
                break;
            }
            if (str_starts_with($trimmed, '..')) {
                $trimmed = substr($trimmed, 1);
            }
            $lines[] = $trimmed;
        }

        return implode("\n", $lines);
    }

    public function close(): void
    {
        if (is_resource($this->socket)) {
            @$this->command('QUIT');
            fclose($this->socket);
            $this->socket = null;
        }
    }

    private function command(string $cmd): string
    {
        $this->write($cmd);
        $response = $this->readLine();
        $this->assertOk($response, $cmd);
        return $response;
    }

    private function write(string $cmd): void
    {
        if (fwrite($this->socket, $cmd . "\r\n") === false) {
            throw new RuntimeException("No se pudo enviar comando POP3: {$cmd}");
        }
    }

    private function readLine(): string
    {
        $line = fgets($this->socket, 8192);
        if ($line === false) {
            throw new RuntimeException('Lectura vacía o timeout desde servidor POP3.');
        }
        return rtrim($line, "\r\n");
    }

    private function assertOk(string $response, string $context): void
    {
        if (!str_starts_with($response, '+OK')) {
            throw new RuntimeException("POP3 error en {$context}: {$response}");
        }
    }
}