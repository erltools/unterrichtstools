<?php
// Belastung & Feedback (Sport): Schnittstelle ohne Datenbank.
// Pro Stunde eine JSON-Datei in ./daten/: Einstellungen, Belastungswerte (OMNI-Skala, optional Puls) und
// Bewertungen der Workouts je Gruppe. Keine Namen, keine IP-Adressen; Geräte nur als Hash pro Runde.
// Runden werden nach 24 Stunden gelöscht, mit „Stunde beenden“ oder „Neue Stunde“ sofort.
// Fester Raumcode (z. B. SP8A): In ./daten/raeume/ steht nur, dass es den Code gibt, mit einem Hash der Lehrer-PIN.
// Er wird gelöscht, wenn er ein Jahr lang nicht benutzt wurde. Gemeinsamer Teil: ../gemeinsam/runden.php

declare(strict_types=1);
const DIR = __DIR__ . '/daten';
const RAUM_DIR = DIR . '/raeume';
require __DIR__ . '/../gemeinsam/runden.php';
require __DIR__ . '/../gemeinsam/wortfilter.php';

const MAX_GRUPPEN = 6;
const MAX_KRITERIEN = 8;
const MAX_KRIT_LEN = 80;
const MAX_TIPP = 100;
const MAX_WERTE_GRUPPE = 40;     // Belastungswerte pro Gruppe und Zirkelrunde
const MAX_VERLAUF = 30;          // gemerkte Zirkelrunden (nur Durchschnitte)
const MAX_GERAETE = 60;
const ONLINE_SEK = 40;           // so lange gilt ein iPad nach dem letzten Lebenszeichen als verbunden
const RAUM_MAX_ALTER = 365 * 86400;
const MAX_RAEUME = 3000;
const PIN_FEHL_MAX = 10;         // falsche PINs pro Raum und Stunde

function code_ok($c): string {
  $c = strtoupper(trim(is_scalar($c) ? (string)$c : ''));
  if (!preg_match('/^(\d{4}|(?=[A-Z0-9]*[A-Z])[A-Z0-9]{4,8})$/', $c)) fail('Code ungültig.');
  return $c;
}
function ist_raum(string $c): bool { return !preg_match('/^\d{4}$/', $c); }
function raum_datei(string $c): string { return RAUM_DIR . '/' . $c . '.json'; }

function standard_kriterien(): array {
  return ['Ganzer Körper trainiert (Arme, Rumpf, Beine)', 'Leichte und schwere Variante angeboten',
          'Sicher ausgeführt', 'Verständlich angeleitet', 'Passendes Aufwärmen'];
}
function kriterien_lesen($liste): array {
  $k = [];
  foreach (is_array($liste) ? $liste : [] as $t) {
    $t = clean(is_scalar($t) ? (string)$t : '', MAX_KRIT_LEN);
    if ($t !== '') $k[] = $t;
  }
  $k = array_slice($k, 0, MAX_KRITERIEN);
  return $k ?: standard_kriterien();
}
function gruppen_lesen($n): int { return max(2, min(MAX_GRUPPEN, (int)(is_scalar($n) ? $n : 5))); }
function gruppe_ok(array $d, $g): string {
  $g = (int)(is_scalar($g) ? $g : 0);
  if ($g < 1 || $g > $d['gruppen']) fail('Diese Gruppe gibt es nicht.');
  return (string)$g;
}

function neue_daten(array $in): array {
  return [
    'id' => bin2hex(random_bytes(4)),
    'gruppen' => gruppen_lesen($in['gruppen'] ?? 5),
    'modus' => feld($in, 'modus') === 'feedback' ? 'feedback' : 'omni',
    'einzeln' => (bool)($in['einzeln'] ?? true),
    'puls' => (bool)($in['puls'] ?? false),
    'kriterien' => kriterien_lesen($in['kriterien'] ?? null),
    'omniRunde' => 1,
    'omni' => new stdClass(), 'verlauf' => [], 'fb' => new stdClass(), 'geraete' => new stdClass(),
  ];
}

// Was jedes Schüler-iPad sehen darf (keine Tipps anderer Gruppen).
function publicView(array $d, array $in, string $code): array {
  $v = ['ok' => true, 'id' => $d['id'], 'version' => $d['version'], 'raum' => ist_raum($code), 'gruppen' => $d['gruppen'],
        'modus' => $d['modus'], 'einzeln' => $d['einzeln'], 'puls' => $d['puls'], 'kriterien' => $d['kriterien'],
        'omniRunde' => $d['omniRunde']];
  $g = (int)feld($in, 'g', '0');
  if ($g >= 1 && $g <= $d['gruppen']) {
    $werte = ((array)$d['omni'])[(string)$g] ?? [];
    $v['meins'] = ['anzahl' => count($werte),
                   'wert' => (!$d['einzeln'] && $werte) ? ['w' => $werte[0]['w'], 'p' => $werte[0]['p']] : null,
                   'fb' => (object)(((array)$d['fb'])[(string)$g] ?? [])];
  }
  return $v;
}

// Alles für die Lehrkraft.
function lehrerView(array $d, string $code): array {
  $online = []; $jetzt = time();
  foreach ((array)$d['geraete'] as $x) {
    if ($jetzt - (int)$x['t'] <= ONLINE_SEK) $online[(string)$x['g']] = ($online[(string)$x['g']] ?? 0) + 1;
  }
  $omni = [];
  foreach ((array)$d['omni'] as $g => $liste) $omni[(string)$g] = array_map(fn($e) => ['w' => $e['w'], 'p' => $e['p']], $liste);
  return ['ok' => true, 'code' => $code, 'raum' => ist_raum($code), 'id' => $d['id'], 'version' => $d['version'],
          'gruppen' => $d['gruppen'], 'modus' => $d['modus'], 'einzeln' => $d['einzeln'], 'puls' => $d['puls'],
          'kriterien' => $d['kriterien'], 'omniRunde' => $d['omniRunde'], 'omni' => (object)$omni,
          'verlauf' => $d['verlauf'], 'fb' => $d['fb'], 'online' => (object)$online];
}

function schnitt_je_gruppe(array $d): array {
  $s = [];
  foreach ((array)$d['omni'] as $g => $liste) {
    if (!$liste) continue;
    $s[(string)$g] = round(array_sum(array_column($liste, 'w')) / count($liste), 1);
  }
  return $s;
}

function raeume_aufraeumen(): void {
  foreach (glob(RAUM_DIR . '/*.json') ?: [] as $f) {
    $t = @filemtime($f);
    if ($t !== false && time() - $t > RAUM_MAX_ALTER) @unlink($f);
  }
}

// Fester Raumcode: Code prüfen bzw. neu anlegen, dann eine frische Runde unter diesem Code starten.
function raum_starten(string $code, string $pin, array $daten): string {
  if (!preg_match('/^\d{4,6}$/', $pin)) fail('Die PIN hat 4 bis 6 Ziffern.');
  if (!text_erlaubt(strtolower($code))) fail('Bitte einen anderen Raumcode wählen.');
  if (!is_dir(RAUM_DIR)) @mkdir(RAUM_DIR, 0750, true);
  bremse('falsch', MAX_FALSCH_10MIN, 600, 'Zu viele falsche Versuche. Bitte in 10 Minuten noch einmal versuchen.', false);
  $pfad = raum_datei($code);
  $neu = !is_file($pfad);
  if ($neu) {
    bremse('runde', MAX_NEU_PRO_STUNDE, 3600, 'Aus diesem Netz wurden gerade sehr viele Runden gestartet. Bitte später noch einmal versuchen.');
    if (random_int(1, 20) === 1) raeume_aufraeumen();
    if (count(glob(RAUM_DIR . '/*.json') ?: []) >= MAX_RAEUME) fail('Gerade können keine neuen Raumcodes angelegt werden.', 503);
  }
  $h = fopen($pfad, 'c+');
  if (!$h) fail('Speicherfehler.', 500);
  flock($h, LOCK_EX);
  $raum = json_decode(stream_get_contents($h) ?: '', true);
  if (is_array($raum) && isset($raum['pin'])) {
    $fehl = array_values(array_filter($raum['fehl'] ?? [], fn($t) => is_int($t) && $t > time() - 3600));
    if (count($fehl) >= PIN_FEHL_MAX) { flock($h, LOCK_UN); fclose($h); fail('Zu viele falsche PINs für diesen Raumcode. Bitte in einer Stunde noch einmal versuchen.', 429); }
    if (!password_verify($pin, $raum['pin'])) {
      $fehl[] = time(); $raum['fehl'] = $fehl;
      ftruncate($h, 0); rewind($h); fwrite($h, json_encode($raum)); fflush($h);
      flock($h, LOCK_UN); fclose($h);
      bremse_zaehlen('falsch', 600);
      fail('Diesen Raumcode gibt es schon, und die PIN passt nicht. Falls er nicht dir gehört: bitte einen anderen Code wählen.', 403);
    }
    $raum['fehl'] = [];
  } else {
    $raum = ['pin' => password_hash($pin, PASSWORD_DEFAULT), 'fehl' => []];
  }
  ftruncate($h, 0); rewind($h); fwrite($h, json_encode($raum)); fflush($h);
  flock($h, LOCK_UN); fclose($h);
  @touch($pfad);

  // Alte Runde unter diesem Code ist damit weg.
  cleanup();
  if (count(glob(DIR . '/*.json') ?: []) >= MAX_ROUNDS) fail('Gerade sind zu viele Runden offen. Bitte später erneut versuchen.', 503);
  $key = bin2hex(random_bytes(16));
  $data = ['created' => time(), 'open' => true, 'version' => 1, 'keyHash' => hash('sha256', $key)] + $daten;
  if (file_put_contents(file_for($code), json_encode($data, JSON_UNESCAPED_UNICODE), LOCK_EX) === false) fail('Speicherfehler.', 500);
  return $key;
}

$in = eingabe();
$action = feld($in, 'action');
if ($action === 'ping') out(['ok' => true]);

switch ($action) {
  case 'create': {
    $daten = neue_daten($in);
    $raum = feld($in, 'raum');
    if ($raum !== '') {
      $code = code_ok($raum);
      if (!ist_raum($code)) fail('Der Raumcode braucht mindestens einen Buchstaben.');
      $key = raum_starten($code, feld($in, 'pin'), $daten);
    } else {
      [$code, $key] = neueRunde($daten);
    }
    out(['ok' => true, 'code' => $code, 'key' => $key, 'id' => $daten['id']]);
  }

  case 'get': {
    $code = code_ok($in['r'] ?? '');
    // Fester Raum, aber gerade keine Stunde gestartet: warten, ohne als falscher Code zu zählen.
    if (ist_raum($code) && !is_file(file_for($code)) && is_file(raum_datei($code))) out(['ok' => true, 'wartet' => true]);
    [$d] = withRound($code, null, false);
    if (isset($in['v'], $in['id']) && (int)$in['v'] === $d['version'] && feld($in, 'id') === $d['id'])
      out(['ok' => true, 'changed' => false, 'version' => $d['version']]);
    out(publicView($d, $in, $code) + ['changed' => true]);
  }

  case 'da': {
    // Lebenszeichen eines Schüler-iPads: zeigt der Lehrkraft den grünen Punkt der Gruppe.
    $code = code_ok($in['r'] ?? '');
    if (ist_raum($code) && !is_file(file_for($code)) && is_file(raum_datei($code))) out(['ok' => true, 'wartet' => true]);
    $dev = deviceHash($code, $in['device'] ?? '');
    withRound($code, function (array &$d) use ($in, $dev) {
      $g = (int)gruppe_ok($d, $in['g'] ?? 0);
      $ger = (array)$d['geraete'];
      foreach ($ger as $k => $x) if (time() - (int)$x['t'] > 7200) unset($ger[$k]);
      if (!isset($ger[$dev]) && count($ger) >= MAX_GERAETE) fail('Diese Runde ist voll.', 409);
      $ger[$dev] = ['g' => $g, 't' => time()];
      $d['geraete'] = (object)$ger;
    }, true);
    out(['ok' => true]);
  }

  case 'omni': {
    $code = code_ok($in['r'] ?? '');
    eingabe_bremsen();
    $dev = deviceHash($code, $in['device'] ?? '');
    [, $anzahl] = withRound($code, function (array &$d) use ($in, $dev) {
      $g = gruppe_ok($d, $in['g'] ?? 0);
      if ($d['modus'] !== 'omni') fail('Gerade wird nicht die Belastung abgefragt.', 409);
      if ((int)feld($in, 'runde', '0') !== $d['omniRunde']) fail('Es hat eine neue Runde begonnen. Bitte noch einmal eintragen.', 409);
      $w = (int)feld($in, 'w', '-1');
      if ($w < 0 || $w > 10) fail('Bitte einen Wert von 0 bis 10 wählen.');
      $p = (int)feld($in, 'p', '0');
      if ($p !== 0 && ($p < 40 || $p > 240)) fail('Der Puls muss zwischen 40 und 240 Schlägen pro Minute liegen.');
      $omni = (array)$d['omni'];
      $liste = $omni[$g] ?? [];
      if ($d['einzeln']) {
        if (count($liste) >= MAX_WERTE_GRUPPE) fail('Diese Gruppe hat schon sehr viele Werte eingetragen.', 409);
        $liste[] = ['w' => $w, 'p' => $p, 'd' => $dev];
      } else {
        $liste = [['w' => $w, 'p' => $p, 'd' => $dev]];
      }
      $omni[$g] = $liste;
      $d['omni'] = (object)$omni;
      $d['version']++;
      return count($liste);
    }, true);
    out(['ok' => true, 'anzahl' => $anzahl]);
  }

  case 'omniWeg': {
    // Letzten Wert dieses iPads in der laufenden Zirkelrunde zurücknehmen (vertippt).
    $code = code_ok($in['r'] ?? '');
    $dev = deviceHash($code, $in['device'] ?? '');
    [, $anzahl] = withRound($code, function (array &$d) use ($in, $dev) {
      $g = gruppe_ok($d, $in['g'] ?? 0);
      if ((int)feld($in, 'runde', '0') !== $d['omniRunde']) fail('Es hat schon eine neue Runde begonnen.', 409);
      $omni = (array)$d['omni'];
      $liste = $omni[$g] ?? [];
      for ($i = count($liste) - 1; $i >= 0; $i--) {
        if ($liste[$i]['d'] === $dev) { array_splice($liste, $i, 1); $d['version']++; break; }
      }
      $omni[$g] = $liste;
      $d['omni'] = (object)$omni;
      return count($liste);
    }, true);
    out(['ok' => true, 'anzahl' => $anzahl]);
  }

  case 'fb': {
    $code = code_ok($in['r'] ?? '');
    eingabe_bremsen();
    withRound($code, function (array &$d) use ($in) {
      $g = gruppe_ok($d, $in['g'] ?? 0);
      $fuer = gruppe_ok($d, $in['fuer'] ?? 0);
      if ($d['modus'] !== 'feedback') fail('Gerade wird nicht bewertet.', 409);
      if ($fuer === $g) fail('Die eigene Gruppe könnt ihr nicht bewerten.');
      $werte = is_array($in['werte'] ?? null) ? array_values($in['werte']) : [];
      if (count($werte) !== count($d['kriterien'])) fail('Die Lehrkraft hat die Kriterien geändert. Bitte noch einmal bewerten.', 409);
      $w = [];
      foreach ($werte as $x) {
        $x = is_scalar($x) ? (int)$x : -1;
        if ($x < 0 || $x > 2) fail('Bitte jedes Kriterium bewerten.');
        $w[] = $x;
      }
      $tipp = clean(feld($in, 'tipp'), MAX_TIPP);
      if ($tipp !== '' && !text_erlaubt($tipp)) fail('Bitte den Tipp freundlich formulieren.');
      $fb = (array)$d['fb'];
      $von = (array)($fb[$g] ?? []);
      $von[$fuer] = ['w' => $w, 't' => $tipp];
      $fb[$g] = (object)$von;
      $d['fb'] = (object)$fb;
      $d['version']++;
    }, true);
    out(['ok' => true]);
  }

  // ---------- nur Lehrkraft (mit Schlüssel) ----------
  case 'lehrer': {
    $code = code_ok($in['r'] ?? '');
    [$d] = withRound($code, null, false);
    checkKey($d, feld($in, 'key'));
    out(lehrerView($d, $code));
  }

  case 'set': {
    $code = code_ok($in['r'] ?? '');
    withRound($code, function (array &$d) use ($in) {
      checkKey($d, feld($in, 'key'));
      if (isset($in['modus'])) $d['modus'] = feld($in, 'modus') === 'feedback' ? 'feedback' : 'omni';
      if (isset($in['puls'])) $d['puls'] = (bool)$in['puls'];
      if (isset($in['einzeln']) && (bool)$in['einzeln'] !== $d['einzeln']) {
        $d['einzeln'] = (bool)$in['einzeln'];
        $d['omni'] = new stdClass();     // Einzel- und Gruppenwerte nicht mischen
      }
      if (isset($in['gruppen'])) {
        $n = gruppen_lesen($in['gruppen']);
        if ($n < $d['gruppen']) {
          $omni = (array)$d['omni']; $fb = (array)$d['fb'];
          foreach (array_keys($omni) as $g) if ((int)$g > $n) unset($omni[$g]);
          foreach (array_keys($fb) as $g) {
            if ((int)$g > $n) { unset($fb[$g]); continue; }
            $von = (array)$fb[$g];
            foreach (array_keys($von) as $f) if ((int)$f > $n) unset($von[$f]);
            $fb[$g] = (object)$von;
          }
          $d['omni'] = (object)$omni; $d['fb'] = (object)$fb;
        }
        $d['gruppen'] = $n;
      }
      if (isset($in['kriterien'])) {
        $k = kriterien_lesen($in['kriterien']);
        if ($k !== $d['kriterien']) { $d['kriterien'] = $k; $d['fb'] = new stdClass(); }
      }
      $d['version']++;
    }, true);
    out(['ok' => true]);
  }

  case 'omniNeu': {
    // Nächste Zirkelrunde: Durchschnitte merken, Werte leeren.
    $code = code_ok($in['r'] ?? '');
    withRound($code, function (array &$d) use ($in) {
      checkKey($d, feld($in, 'key'));
      $s = schnitt_je_gruppe($d);
      if ($s) {
        $d['verlauf'][] = ['runde' => $d['omniRunde'], 'schnitt' => (object)$s];
        $d['verlauf'] = array_slice($d['verlauf'], -MAX_VERLAUF);
      }
      $d['omni'] = new stdClass();
      $d['omniRunde']++;
      $d['version']++;
    }, true);
    out(['ok' => true]);
  }

  case 'fbLeeren': {
    $code = code_ok($in['r'] ?? '');
    withRound($code, function (array &$d) use ($in) {
      checkKey($d, feld($in, 'key'));
      $d['fb'] = new stdClass();
      $d['version']++;
    }, true);
    out(['ok' => true]);
  }

  case 'ende': {
    // Stunde beenden: alle Werte und Bewertungen sofort löschen (ein fester Raumcode bleibt reserviert).
    $code = code_ok($in['r'] ?? '');
    withRound($code, function (array &$d) use ($in) { checkKey($d, feld($in, 'key')); }, false);
    @unlink(file_for($code));
    out(['ok' => true]);
  }

  default:
    fail('Unbekannte Aktion.');
}
