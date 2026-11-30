<?php
// Schutz vor Missbrauch für alle Server-Teile: Mengengrenzen pro Netz ("Bremse").
//
// Damit niemand mit einem Programm tausende Runden anlegt, Codes durchprobiert oder den Speicher füllt,
// zählt der Server kurz mit, wie oft aus einem Netz etwas angefragt wurde. Gespeichert wird dabei NICHT
// die IP-Adresse, sondern nur ein Prüfwert daraus, der mit einem geheimen Zufallswert gebildet wird.
// Dieser Zufallswert wird jeden Tag neu erzeugt, danach lässt sich kein Prüfwert mehr einer Adresse zuordnen.
// Die Zählerdateien werden spätestens nach einem Tag gelöscht.
//
// Achtung Schul-WLAN: Eine ganze Schule hat meist EINE Adresse nach außen. Die Grenzen sind deshalb großzügig.

declare(strict_types=1);

if (realpath($_SERVER['SCRIPT_FILENAME'] ?? '') === __FILE__) { http_response_code(404); exit; }

// Fehlermeldungen von PHP nie im Browser zeigen (sie verraten Ordnernamen auf dem Server).
@ini_set('display_errors', '0');

const SCHUTZ_DIR = __DIR__ . '/schutz';
const SCHUTZ_MAX_ALTER = 86400;   // Zählerdateien und Zufallswert höchstens 1 Tag

function schutz_salz(): string {
  $f = SCHUTZ_DIR . '/salz.txt';
  $t = @filemtime($f);
  $s = ($t !== false && time() - $t < SCHUTZ_MAX_ALTER) ? (string)@file_get_contents($f) : '';
  if (strlen($s) !== 64) {
    $s = bin2hex(random_bytes(32));
    @file_put_contents($f, $s, LOCK_EX);
    @chmod($f, 0600);
  }
  return $s;
}

// Prüfwert für das anfragende Netz. Bei IPv6 zählt das ganze /64-Netz (ein Gerät hat dort viele Adressen).
function schutz_netz(): string {
  $ip = (string)($_SERVER['REMOTE_ADDR'] ?? '');
  if (filter_var($ip, FILTER_VALIDATE_IP, FILTER_FLAG_IPV6)) {
    $bin = inet_pton($ip);
    if ($bin !== false) $ip = bin2hex(substr($bin, 0, 8));
  }
  return substr(hash_hmac('sha256', $ip, schutz_salz()), 0, 20);
}

function schutz_datei(string $art): string {
  return SCHUTZ_DIR . '/' . preg_replace('/[^a-z0-9]/', '', $art) . '-' . schutz_netz() . '.json';
}

// Höchstens $max Vorgänge der Art $art in $sekunden aus demselben Netz. Sonst Abbruch mit $meldung (Status 429).
// $zaehlen = false: nur prüfen, nicht mitzählen (für Fehlversuche, die erst hinterher mit bremse_zaehlen() zählen).
function bremse(string $art, int $max, int $sekunden, string $meldung, bool $zaehlen = true): void {
  if (random_int(1, 50) === 1) schutz_aufraeumen();
  $f = schutz_datei($art);
  if (!$zaehlen && !is_file($f)) return; // noch kein Fehlversuch aus diesem Netz: nichts zu prüfen
  $h = @fopen($f, 'c+');
  if (!$h) return; // Lieber weiterarbeiten als die Klasse aussperren.
  flock($h, LOCK_EX);
  $zeiten = json_decode(stream_get_contents($h) ?: '[]', true);
  $grenze = time() - $sekunden;
  $zeiten = array_values(array_filter(is_array($zeiten) ? $zeiten : [], fn($t) => is_int($t) && $t > $grenze));
  $voll = count($zeiten) >= $max;
  if (!$voll && $zaehlen) $zeiten[] = time();
  ftruncate($h, 0); rewind($h); fwrite($h, json_encode($zeiten)); fflush($h);
  flock($h, LOCK_UN); fclose($h);
  if ($voll) {
    http_response_code(429);
    header('Retry-After: ' . min($sekunden, 3600));
    echo json_encode(['ok' => false, 'error' => $meldung], JSON_UNESCAPED_UNICODE);
    exit;
  }
}

// Einen Vorgang nachträglich zählen (z. B. einen falschen Code), ohne zu prüfen.
function bremse_zaehlen(string $art, int $sekunden): void {
  $h = @fopen(schutz_datei($art), 'c+');
  if (!$h) return;
  flock($h, LOCK_EX);
  $zeiten = json_decode(stream_get_contents($h) ?: '[]', true);
  $grenze = time() - $sekunden;
  $zeiten = array_values(array_filter(is_array($zeiten) ? $zeiten : [], fn($t) => is_int($t) && $t > $grenze));
  $zeiten[] = time();
  ftruncate($h, 0); rewind($h); fwrite($h, json_encode($zeiten)); fflush($h);
  flock($h, LOCK_UN); fclose($h);
}

function schutz_aufraeumen(): void {
  foreach (glob(SCHUTZ_DIR . '/*.json') ?: [] as $f) {
    $t = @filemtime($f);
    if ($t !== false && time() - $t > SCHUTZ_MAX_ALTER) @unlink($f);
  }
}

if (!is_dir(SCHUTZ_DIR)) @mkdir(SCHUTZ_DIR, 0750, true);
