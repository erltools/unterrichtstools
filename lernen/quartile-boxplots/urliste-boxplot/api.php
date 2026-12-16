<?php
// Boxplot – Von der Urliste bis zum Boxplot: Messwerte per Code sichern und wieder laden. Ohne Datenbank.
// Jede Sicherung ist eine JSON-Datei in ./daten/ (nur Bezeichnung, Einheit und Zahlen; keine Namen, keine IP-Adressen).
// Eine Sicherung wird 30 Tage nach dem Speichern gelöscht (Abrufe verlängern die Frist nicht).
//
// Aktionen:
//   POST {action:"sichern", was, einheit, werte:[162, 158.5, ...]}  -> {ok, code}
//   GET  ?action=laden&code=K7M4P                                   -> {ok, daten:{was, einheit, werte}}

declare(strict_types=1);
require __DIR__ . '/../../../gemeinsam/schutz.php';
require __DIR__ . '/../../../gemeinsam/wortfilter.php';

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');

const DIR = __DIR__ . '/daten';
const MAX_ALTER = 30 * 86400;           // höchstens 30 Tage ab dem Speichern
const MAX_DATEIEN = 20000;
const MAX_GESAMT = 100 * 1024 * 1024;   // höchstens 100 MB für alle Sicherungen zusammen
const MAX_WERTE = 100;
const ZEICHEN = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ'; // ohne 0/O und 1/I
const LAENGE = 5;
const MAX_SICHERN_PRO_STUNDE = 60;
const MAX_SICHERN_PRO_TAG = 200;
const MAX_FALSCH_10MIN = 60;

function out(array $d, int $status = 200): void { http_response_code($status); echo json_encode($d, JSON_UNESCAPED_UNICODE); exit; }
function fail(string $msg, int $status = 400): void { out(['ok' => false, 'error' => $msg], $status); }
function clean($s, int $max): string {
  $s = preg_replace('/[\x00-\x1F\x7F]/u', ' ', is_scalar($s) ? (string)$s : '') ?? '';
  $s = preg_replace('/\s+/u', ' ', $s) ?? '';
  return mb_substr(trim($s), 0, $max);
}
function datei(string $code): string { return DIR . '/' . $code . '.json'; }
function codeLesen($c): string {
  $c = strtoupper(preg_replace('/[\s\-]/', '', is_scalar($c) ? (string)$c : '') ?? '');
  if (!preg_match('/^[' . ZEICHEN . ']{' . LAENGE . '}$/', $c)) fail('Diesen Code gibt es nicht. Bitte noch einmal prüfen.', 404);
  return $c;
}
function aufraeumen(): void {
  foreach (array_merge(glob(DIR . '/*.json') ?: [], glob(DIR . '/index-*') ?: []) as $f) {
    $t = filemtime($f);
    if ($t !== false && time() - $t > MAX_ALTER) @unlink($f);
  }
}

if (!is_dir(DIR)) @mkdir(DIR, 0750, true);
$in = $_SERVER['REQUEST_METHOD'] === 'POST' ? (json_decode(file_get_contents('php://input') ?: '', true) ?: []) : $_GET;
if (!is_array($in)) $in = [];
$action = is_scalar($in['action'] ?? '') ? (string)($in['action'] ?? '') : '';

switch ($action) {
  case 'sichern': {
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') fail('Nur per POST.', 405);
    $werte = [];
    foreach (array_slice(is_array($in['werte'] ?? null) ? $in['werte'] : [], 0, MAX_WERTE) as $v) {
      if (!is_int($v) && !is_float($v)) continue;
      $v = round((float)$v, 2);
      if (is_finite($v) && $v >= 0 && $v <= 10000000) $werte[] = $v;
    }
    if (count($werte) < 1) fail('Es sind noch keine Werte eingetragen.');
    $was = clean($in['was'] ?? '', 40); $einheit = clean($in['einheit'] ?? '', 10);
    if (!text_erlaubt($was)) $was = '';
    if (!text_erlaubt($einheit)) $einheit = '';
    $daten = ['was' => $was, 'einheit' => $einheit, 'werte' => $werte];
    $json = json_encode($daten, JSON_UNESCAPED_UNICODE);

    // Gleiche Daten schon einmal gesichert? Dann denselben Code zurückgeben.
    $index = DIR . '/index-' . substr(hash('sha256', $json), 0, 24);
    if (is_file($index)) {
      $alt = trim((string)file_get_contents($index));
      if ($alt !== '' && is_file(datei($alt))) { out(['ok' => true, 'code' => $alt]); }
    }

    $voll = 'Von diesem Netz wurde gerade sehr oft gesichert. Bitte später noch einmal versuchen. Die Werte auf diesem Gerät bleiben erhalten.';
    bremse('boxplotstunde', MAX_SICHERN_PRO_STUNDE, 3600, $voll);
    bremse('boxplottag', MAX_SICHERN_PRO_TAG, 86400, $voll);
    aufraeumen();
    $dateien = glob(DIR . '/*.json') ?: [];
    $gesamt = strlen($json);
    foreach ($dateien as $f) $gesamt += (int)@filesize($f);
    if (count($dateien) >= MAX_DATEIEN || $gesamt > MAX_GESAMT) fail('Der Speicherplatz ist voll. Bitte wenden Sie sich an den Betreiber dieser Seite (Kontakt im Impressum).', 507);
    $versuche = 0;
    do {
      $code = '';
      for ($i = 0; $i < LAENGE; $i++) $code .= ZEICHEN[random_int(0, strlen(ZEICHEN) - 1)];
      if (++$versuche > 20) fail('Speicherfehler.', 500);
    } while (is_file(datei($code)));
    if (file_put_contents(datei($code), $json, LOCK_EX) === false) fail('Speicherfehler.', 500);
    @file_put_contents($index, $code, LOCK_EX);
    out(['ok' => true, 'code' => $code]);
  }

  case 'laden': {
    bremse('boxplotfalsch', MAX_FALSCH_10MIN, 600, 'Zu viele falsche Codes. Bitte in 10 Minuten noch einmal versuchen.', false);
    $code = codeLesen($in['code'] ?? '');
    $f = datei($code);
    if (!is_file($f) || (filemtime($f) !== false && time() - filemtime($f) > MAX_ALTER)) {
      bremse_zaehlen('boxplotfalsch', 600);
      fail('Diesen Code gibt es nicht. Bitte noch einmal prüfen.', 404);
    }
    $daten = json_decode((string)file_get_contents($f), true);
    if (!is_array($daten)) fail('Diese Daten sind beschädigt.', 500);
    out(['ok' => true, 'code' => $code, 'daten' => $daten]);
  }

  default:
    fail('Unbekannte Aktion.');
}
