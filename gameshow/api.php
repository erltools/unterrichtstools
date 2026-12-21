<?php
// Gameshow: eigene Aufgaben per Code teilen. Gleiches Muster wie vokabelfussball/api.php, ohne Datenbank.
// Jede geteilte Sammlung ist eine JSON-Datei in ./sammlungen/ (nur Name und Aufgaben; keine Namen von Personen, keine IP-Adressen).
// Eine Sammlung wird gelöscht, wenn sie 5 Jahre lang nicht abgerufen wurde. Jeder Abruf setzt die Frist neu.
//
// Aktionen:
//   POST {action:"teilen", name, aufgaben:[[art, text, loesung], ...]}  -> {ok, code}
//   GET  ?action=laden&code=K7M4P                                       -> {ok, sammlung:{name, aufgaben}}

declare(strict_types=1);
require __DIR__ . '/../gemeinsam/schutz.php';
require __DIR__ . '/../gemeinsam/wortfilter.php';

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');

const DIR = __DIR__ . '/sammlungen';
const ALT_DIR = __DIR__ . '/../gluecksrad/gameshow/sammlungen'; // früherer Ort (bis 16.12.2026), Sammlungen ziehen beim ersten Abruf um
const MAX_ALTER = 5 * 365 * 86400;       // 5 Jahre ohne Abruf
const MAX_SAMMLUNGEN = 20000;            // Schutz vor Missbrauch
const MAX_GESAMT = 512 * 1024 * 1024;    // höchstens 512 MB für alle Sammlungen zusammen (Webspace: 25 GB)
const MAX_AUFGABEN = 300;
const MAX_TEXT = 200;
const MAX_LOESUNG = 120;
const ARTEN = ['quiz', 'summen', 'pantomime', 'zeichnen', 'erklaeren', 'aufzaehlen', 'mitmachen'];
const ZEICHEN = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ'; // ohne 0/O und 1/I
const LAENGE = 5;
const MAX_TEILEN_PRO_STUNDE = 30;
const MAX_TEILEN_PRO_TAG = 100;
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
  case 'teilen': {
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') fail('Nur per POST.', 405);
    $aufgaben = [];
    foreach (array_slice(is_array($in['aufgaben'] ?? null) ? $in['aufgaben'] : [], 0, MAX_AUFGABEN) as $a) {
      if (!is_array($a)) continue;
      $art = is_scalar($a[0] ?? null) ? (string)$a[0] : '';
      // Feste Arten oder eigene Art „e:Name“ / „g:Name“ (geheim); Name aus Buchstaben, Ziffern, Leerzeichen, - ! ? ., höchstens 20 Zeichen
      $eigen = preg_match('/^[eg]:[\p{L}\p{N}][\p{L}\p{N} \-!?.]{0,19}$/u', $art) === 1;
      if (!$eigen && !in_array($art, ARTEN, true)) continue;
      if ($eigen && !text_erlaubt(substr($art, 2))) fail('Eine Aufgabenart enthält ein Wort, das hier nicht geteilt werden kann. Bitte ändern.');
      $text = clean($a[1] ?? '', MAX_TEXT); $loesung = clean($a[2] ?? '', MAX_LOESUNG);
      if ($text === '') continue;
      if (!text_erlaubt($text . ' ' . $loesung)) fail('Eine Aufgabe enthält ein Wort, das hier nicht geteilt werden kann. Bitte ändern.');
      $aufgaben[] = [$art, $text, $loesung];
    }
    if (!$aufgaben) fail('Es gibt noch keine Aufgaben zum Teilen.');
    $name = clean($in['name'] ?? '', 40);
    if (!text_erlaubt($name)) $name = '';
    $sammlung = ['name' => $name ?: 'Eigene Aufgaben', 'aufgaben' => $aufgaben];
    $json = json_encode($sammlung, JSON_UNESCAPED_UNICODE);

    // Gleiche Sammlung schon einmal geteilt? Dann denselben Code zurückgeben.
    $index = DIR . '/index-' . substr(hash('sha256', $json), 0, 24);
    if (is_file($index)) {
      $alt = trim((string)file_get_contents($index));
      if ($alt !== '' && is_file(datei($alt))) { @touch(datei($alt)); @touch($index); out(['ok' => true, 'code' => $alt]); }
    }

    $voll = 'Von diesem Netz wurden gerade sehr viele Aufgaben geteilt. Bitte später noch einmal versuchen. Deine Aufgaben auf diesem Gerät funktionieren weiterhin.';
    bremse('showteilenstunde', MAX_TEILEN_PRO_STUNDE, 3600, $voll);
    bremse('showteilentag', MAX_TEILEN_PRO_TAG, 86400, $voll);
    aufraeumen();
    $dateien = glob(DIR . '/*.json') ?: [];
    $gesamt = strlen($json);
    foreach ($dateien as $f) $gesamt += (int)@filesize($f);
    if (count($dateien) >= MAX_SAMMLUNGEN || $gesamt > MAX_GESAMT) fail('Der Speicherplatz für geteilte Aufgaben ist voll. Bitte wende dich an den Betreiber dieser Seite (Kontakt im Impressum). Deine Aufgaben auf diesem Gerät funktionieren weiterhin.', 507);
    $versuche = 0;
    do {
      $code = '';
      for ($i = 0; $i < LAENGE; $i++) $code .= ZEICHEN[random_int(0, strlen(ZEICHEN) - 1)];
      if (++$versuche > 20) fail('Speicherfehler.', 500);
    } while (is_file(datei($code)) || is_file(ALT_DIR . '/' . $code . '.json'));
    if (file_put_contents(datei($code), $json, LOCK_EX) === false) fail('Speicherfehler.', 500);
    @file_put_contents($index, $code, LOCK_EX);
    out(['ok' => true, 'code' => $code]);
  }

  case 'laden': {
    bremse('showfalsch', MAX_FALSCH_10MIN, 600, 'Zu viele falsche Codes. Bitte in 10 Minuten noch einmal versuchen.', false);
    $code = codeLesen($in['code'] ?? '');
    $f = datei($code);
    $alt = ALT_DIR . '/' . $code . '.json';
    if (!is_file($f) && is_file($alt)) { if (!@rename($alt, $f)) $f = $alt; }
    if (!is_file($f) || (filemtime($f) !== false && time() - filemtime($f) > MAX_ALTER)) {
      bremse_zaehlen('showfalsch', 600);
      fail('Diesen Code gibt es nicht. Bitte noch einmal prüfen.', 404);
    }
    $sammlung = json_decode((string)file_get_contents($f), true);
    if (!is_array($sammlung)) fail('Diese Sammlung ist beschädigt.', 500);
    @touch($f); // Frist neu starten
    out(['ok' => true, 'code' => $code, 'sammlung' => $sammlung]);
  }

  default:
    fail('Unbekannte Aktion.');
}
