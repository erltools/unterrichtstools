<?php
// Einfacher Wortfilter für Eingaben, die auf dem Smartboard erscheinen (Wortwolke).
// Er fängt grobe Beleidigungen und vulgäre Wörter ab, auch in Schreibweisen wie "F1ck" oder "fiiick".
// Kein Filter ist perfekt: Die Lehrkraft kann jedes Wort in der Wolke antippen und entfernen.
//
// Liste erweitern: Wörter klein schreiben, ohne Umlaute (ä -> a, ö -> o, ü -> u, ß -> ss).
//   TEILWORT:  wird auch mitten in einem Wort gefunden ("Hurensohn" auch in "duhurensohn").
//              Nur Wörter eintragen, die in keinem normalen Wort vorkommen.
//   GANZWORT:  nur, wenn die Eingabe genau dieses Wort ist (auch mit Endung -e, -n, -en, -s, -er).
//              Für Wörter, die sonst in harmlosen Wörtern stecken ("arsch" in "Marsch").

declare(strict_types=1);

if (realpath($_SERVER['SCRIPT_FILENAME'] ?? '') === __FILE__) { http_response_code(404); exit; }

const WORTFILTER_TEILWORT = [
  'fick', 'fuck', 'fotze', 'votze', 'wichser', 'wixer', 'wichs', 'hurensohn', 'arschloch', 'arschgeige', 'arschgesicht',
  'scheis', 'schwuchtel', 'missgeburt', 'mistgeburt', 'porno', 'pimmel', 'kanake', 'neger', 'nigger', 'nigga',
  'heilhitler', 'siegheil', 'drecksau', 'dreckssau', 'drecksack', 'bitch', 'cunt', 'asshole', 'wanker', 'pussy',
  'motherf', 'blowjob', 'flittchen',
];
const WORTFILTER_GANZWORT = [
  'arsch', 'hure', 'nutte', 'schlampe', 'titten', 'kacke', 'kotze', 'spast', 'spasti', 'behindi', 'pisser', 'penner',
  'mongo', 'shit', 'cock',
];

// Schreibweise vereinheitlichen: klein, Umlaute auflösen, Ziffern als Buchstaben, nur a-z behalten.
function wortfilter_norm(string $s, bool $doppelWeg): string {
  $s = mb_strtolower($s);
  $s = strtr($s, ['ä' => 'a', 'ö' => 'o', 'ü' => 'u', 'ß' => 'ss', 'é' => 'e', 'è' => 'e', 'á' => 'a', 'à' => 'a',
                  'í' => 'i', 'ó' => 'o', 'ú' => 'u', '0' => 'o', '1' => 'i', '!' => 'i', '3' => 'e', '4' => 'a',
                  '@' => 'a', '5' => 's', '$' => 's', '7' => 't', 'ph' => 'f']);
  $s = preg_replace('/[^a-z]/', '', $s) ?? '';
  // Gedehnte Buchstaben kürzen: "fiiiick" -> "fiick". Bei $doppelWeg bleibt jeder Buchstabe einfach ("fick").
  return $doppelWeg ? (preg_replace('/(.)\1+/', '$1', $s) ?? '') : (preg_replace('/(.)\1{2,}/', '$1$1', $s) ?? '');
}

// true, wenn das Wort angezeigt werden darf.
// Verglichen wird die Eingabe einmal in normaler Form und einmal ohne Doppelbuchstaben ("fiiick" -> "fick").
// Listenwörter mit Doppelbuchstaben ("nigger") werden nur in normaler Form verglichen, sonst träfe es "Niger".
function wort_erlaubt(string $wort): bool {
  $normal = wortfilter_norm($wort, false);
  $einfach = wortfilter_norm($wort, true);
  if ($normal === '') return true;
  foreach (WORTFILTER_TEILWORT as $t) {
    if (str_contains($normal, $t)) return false;
    if ($t === wortfilter_norm($t, true) && str_contains($einfach, $t)) return false;
  }
  foreach (WORTFILTER_GANZWORT as $g) {
    $muster = '/^' . preg_quote($g, '/') . '(e|n|en|s|er|ern)?$/';
    if (preg_match($muster, $normal)) return false;
    if ($g === wortfilter_norm($g, true) && preg_match($muster, $einfach)) return false;
  }
  return true;
}

// true, wenn kein Wort im Text gefiltert wird (für ganze Sätze, z. B. Gameshow-Aufgaben oder Vokabelpaare).
function text_erlaubt(string $s): bool {
  foreach (preg_split('/[\s,.;:!?„“"()\/|=-]+/u', $s) ?: [] as $w) if ($w !== '' && !wort_erlaubt($w)) return false;
  return true;
}
