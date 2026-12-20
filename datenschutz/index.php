<?php require __DIR__ . '/../gemeinsam/kontakt.php'; ?>
<!doctype html>
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>Datenschutz · Klassenkit</title>
<link rel="stylesheet" href="../schrift/schrift.css">
<link rel="stylesheet" href="../gemeinsam/zurueck.css">
<link rel="stylesheet" href="../gemeinsam/textseite.css">
<link rel="stylesheet" href="../gemeinsam/thema.css">
<script src="../gemeinsam/thema.js"></script>
</head>
<body>
<a class="zurueck" href="../" aria-label="Zurück zur Startseite">‹ Startseite</a>
<main>
  <h1>Datenschutzerklärung</h1>

  <h2>Kurz gesagt</h2>
  <ul>
    <li>Keine Anmeldung, keine Cookies, kein Tracking, keine Werbung.</li>
    <li>Keine Verbindungen zu fremden Diensten. Auch die Schrift liegt auf diesem Server.</li>
    <li>Namenslisten, Sitzpläne und Einstellungen bleiben nur auf Ihrem Gerät.</li>
    <li>Nur Wortwolke, Abstimmung, Gruppen einteilen und Belastung &amp; Feedback speichern Daten auf dem Server, ohne Namen, und löschen sie nach 24 Stunden.</li>
    <li>Bei Vokabelfußball können Sie eine Vokabelliste mit einem Code teilen, in der Gameshow eigene Aufgaben. Nur dann liegt diese Liste auf dem Server.</li>
    <li>Beim Boxplot (Lerneinheit Quartile und Boxplots) können Sie Messwerte mit einem Code sichern. Nur dann liegen diese Zahlen auf dem Server, ohne Namen.</li>
  </ul>

  <h2>1. Verantwortlicher</h2>
  <p>
    <?= k_text('name', 'Vorname Nachname') ?><br>
    <?= k_text('anschrift', 'c/o Name, Straße Hausnummer, PLZ Ort') ?><br>
    E-Mail: <?= k_email() ?>
  </p>
  <p>Ein Datenschutzbeauftragter ist für dieses private Angebot nicht bestellt und nicht vorgeschrieben.</p>

  <h2>2. Hosting und Server-Protokolle</h2>
  <p>Die Website liegt bei der netcup GmbH, Daimlerstraße 25, 76185 Karlsruhe, auf Servern in Deutschland. Mit netcup besteht ein Vertrag zur Auftragsverarbeitung nach Art. 28 DSGVO.</p>
  <p>Beim Aufruf jeder Seite speichert der Webserver automatisch technische Angaben in Protokolldateien:</p>
  <ul>
    <li>IP-Adresse des aufrufenden Geräts</li>
    <li>Datum und Uhrzeit des Aufrufs</li>
    <li>aufgerufene Adresse und übertragene Datenmenge</li>
    <li>Browser und Betriebssystem (User-Agent)</li>
    <li>zuvor besuchte Seite (Referrer), falls übermittelt</li>
  </ul>
  <p>Diese Angaben sind nötig, um die Seite auszuliefern und den Betrieb sicher zu halten, etwa um Angriffe zu erkennen. Rechtsgrundlage ist Art. 6 Abs. 1 lit. f DSGVO. Die Protokolle werden nach <mark>7 Tagen</mark> automatisch gelöscht und nicht mit anderen Daten zusammengeführt.</p>

  <p>Zum Schutz vor Missbrauch (zum Beispiel, damit niemand mit einem Programm Runden-Codes durchprobiert oder den Speicher füllt) zählt der Server bei Wortwolke, Abstimmung, Gruppen einteilen, Belastung &amp; Feedback, beim Teilen von Vokabellisten und Gameshow-Aufgaben, beim Sichern von Messwerten (Boxplot) und beim Feedback-Formular kurz mit, wie viele Anfragen aus einem Netz kommen. Dafür wird nicht die IP-Adresse gespeichert, sondern nur ein Prüfwert, der mit einem geheimen Zufallswert aus ihr gebildet wird. Der Zufallswert wird täglich neu erzeugt, danach lässt sich der Prüfwert keiner Adresse mehr zuordnen. Die Zähler werden spätestens nach einem Tag gelöscht. Rechtsgrundlage ist Art. 6 Abs. 1 lit. f DSGVO, das berechtigte Interesse ist der sichere Betrieb der Seite.</p>

  <h2>3. Speicherung auf Ihrem Gerät</h2>
  <p>Einige Werkzeuge merken sich Einstellungen und Listen im lokalen Speicher Ihres Browsers (localStorage), zum Beispiel:</p>
  <ul>
    <li>Startseite: ob die Seite hell oder dunkel angezeigt wird</li>
    <li>Lautstärke-Ampel und Timer: Einstellungen</li>
    <li>Glücksrad: eingetragene Namen oder Aufgaben; Gameshow: Einstellungen, eigene Aufgaben und der laufende Spielstand</li>
    <li>Sitzplan-Würfel: Klassen, Namen und Sitzpläne</li>
    <li>Mathefußball: Spielstand und Einstellungen</li>
    <li>Vokabelfußball: Spielstand, Einstellungen und eigene Vokabellisten</li>
    <li>Wortwolke, Abstimmung, Gruppen einteilen und Belastung &amp; Feedback: laufende Runde und eine zufällige Geräte-Kennung (siehe Abschnitt 5)</li>
    <li>Belastung &amp; Feedback: gewählte Gruppennummer, Einstellungen, eigene Kriterien und – falls genutzt – der feste Raumcode mit PIN auf dem Gerät der Lehrkraft</li>
    <li>Gruppen einteilen: zuletzt gewählte Anzahl, Plätze und Gruppennamen</li>
    <li>Boxplot – Von der Urliste bis zum Boxplot: eingetippte Messwerte, Bezeichnung und Einheit</li>
  </ul>
  <p>Diese Daten werden nicht an den Server übertragen und sind nur auf diesem Gerät in diesem Browser sichtbar. Die Speicherung ist für die von Ihnen gewünschte Funktion unbedingt erforderlich (§ 25 Abs. 2 Nr. 2 TDDDG). Sie können sie jederzeit löschen, indem Sie die Website-Daten im Browser entfernen (auf dem iPad: Einstellungen › Apps › Safari › Erweitert › Website-Daten).</p>

  <h2>4. Mikrofon (Lautstärke-Ampel)</h2>
  <p>Die Lautstärke-Ampel nutzt das Mikrofon nur, wenn Sie es im Browser erlauben. Der Ton wird ausschließlich im Browser ausgewertet, um die Lautstärke zu messen. Es wird nichts aufgenommen, gespeichert oder übertragen. Die Erlaubnis können Sie in den Browser-Einstellungen jederzeit zurücknehmen.</p>

  <h2>5. Wortwolke, Abstimmung, Gruppen einteilen und Belastung &amp; Feedback</h2>
  <p>Damit die Klasse von eigenen Geräten mitmachen kann, werden bei diesen Werkzeugen Daten auf dem Server gespeichert:</p>
  <ul>
    <li>die Frage und die Antwortmöglichkeiten der Lehrkraft</li>
    <li>die abgeschickten Wörter bzw. Stimmen</li>
    <li>bei Gruppen einteilen: Anzahl und Namen der Gruppen, Zahl der Plätze und der bereits vergebenen Plätze sowie die Nummer der Gruppe, die ein Gerät bekommen hat</li>
    <li>bei Belastung &amp; Feedback: die Einstellungen und Kriterien der Lehrkraft, die angetippten Belastungswerte (0 bis 10) und Pulswerte je Gruppennummer, die Bewertungen der Workouts (gut / teils / noch nicht) und kurze Tipps an andere Gruppen</li>
    <li>ein vierstelliger Runden-Code bzw. ein fester Raumcode der Lehrkraft</li>
    <li>pro Gerät ein Prüfwert, der aus einer zufälligen Kennung gebildet wird. Er dient nur dazu, die Zahl der Eingaben pro Gerät zu begrenzen bzw. einem Gerät bei erneutem Aufruf dieselbe Gruppe zu zeigen, und lässt keinen Rückschluss auf Person oder Gerät zu.</li>
  </ul>
  <p>Namen und IP-Adressen werden in den Runden nicht gespeichert. Grobe Beleidigungen in der Wortwolke werden von einem Wortfilter aussortiert und nicht gespeichert. Jede Runde wird nach 24 Stunden automatisch gelöscht, auf Wunsch der Lehrkraft auch sofort. Rechtsgrundlage ist Art. 6 Abs. 1 lit. f DSGVO, das berechtigte Interesse ist die Bereitstellung der gewünschten Funktion.</p>
  <p>Bei Belastung &amp; Feedback kann die Lehrkraft einen festen Raumcode wählen (z. B. für einen ausgedruckten QR-Code). Dafür bleibt auf dem Server nur der Code mit einem verschlüsselten Prüfwert der PIN gespeichert, ohne Werte oder Bewertungen. Er wird gelöscht, wenn er ein Jahr lang nicht benutzt wurde. Die Werte einer Stunde werden beim nächsten Start, mit „Stunde beenden“ oder spätestens nach 24 Stunden gelöscht.</p>
  <p>Bitte geben Sie in diesen Werkzeugen keine Namen oder andere persönliche Angaben ein, auch nicht als Gruppennamen, Kriterien oder Tipps.</p>

  <h2>6. Vokabellisten und Gameshow-Aufgaben teilen</h2>
  <p>Wenn Sie bei Vokabelfußball auf „Liste teilen“ tippen, wird die Liste auf dem Server gespeichert und Sie erhalten einen fünfstelligen Code. Gespeichert werden nur der Name der Liste, die beiden Sprachen und die Wortpaare. Es werden keine Namen von Personen, keine IP-Adressen und keine Geräte-Kennungen zu der Liste gespeichert. Wer den Code kennt, kann eine Kopie der Liste laden.</p>
  <p>Eine geteilte Liste wird automatisch gelöscht, wenn sie 5 Jahre lang nicht mehr abgerufen wurde. Jeder Abruf startet diese Frist neu. Auf Wunsch wird eine Liste auch sofort gelöscht. Schreiben Sie dazu eine E-Mail mit dem Code an die oben genannte Adresse. Rechtsgrundlage ist Art. 6 Abs. 1 lit. f DSGVO, das berechtigte Interesse ist die Bereitstellung der gewünschten Funktion.</p>
  <p>Das Gleiche gilt für eigene Aufgaben in der Gameshow: Wenn Sie auf „Teilen (Code)“ tippen, werden nur der Name der Show und die Aufgaben mit ihrer Art und Lösung gespeichert, mit derselben Löschfrist von 5 Jahren ohne Abruf.</p>
  <p>Zeigen Sie in der Gameshow einen geheimen Begriff per QR-Code auf einem Handy an, steht der Begriff nur im Link selbst (im Teil hinter „#“). Dieser Teil wird vom Browser nicht an den Server geschickt und nirgends gespeichert.</p>
  <p>Bitte schreiben Sie keine Namen oder andere persönliche Angaben in Listen oder Aufgaben, die Sie teilen.</p>

  <h2>6a. Messwerte sichern (Boxplot)</h2>
  <p>Wenn Sie im Sonderkapitel „Boxplot – Von der Urliste bis zum Boxplot“ auf „Code für diese Werte erzeugen“ tippen, werden die Messwerte auf dem Server gespeichert und Sie erhalten einen fünfstelligen Code. Gespeichert werden nur die Zahlen, die Bezeichnung (z. B. „Körpergröße“) und die Einheit. Es werden keine Namen, keine IP-Adressen und keine Geräte-Kennungen zu den Werten gespeichert. Wer den Code kennt, kann die Werte laden.</p>
  <p>Gesicherte Werte werden 30 Tage nach dem Speichern automatisch gelöscht. Ein Abruf verlängert diese Frist nicht. Auf Wunsch werden sie auch sofort gelöscht. Schreiben Sie dazu eine E-Mail mit dem Code an die oben genannte Adresse. Rechtsgrundlage ist Art. 6 Abs. 1 lit. f DSGVO, das berechtigte Interesse ist die Bereitstellung der gewünschten Funktion.</p>

  <h2>7. Feedback-Formular</h2>
  <p>Wenn Sie das Feedback-Formular abschicken, wird Ihre Nachricht mit dem gewählten Bereich und, falls angegeben, Ihrer E-Mail-Adresse als E-Mail an den Verantwortlichen geschickt. Auf dem Server wird die Nachricht nicht gespeichert. Gespeichert werden nur die Zeitpunkte der Sendungen der letzten 24 Stunden, ohne Inhalt und ohne IP-Adresse, um die Zahl der Nachrichten zu begrenzen. Die E-Mail wird gelöscht, sobald Ihr Anliegen erledigt ist. Rechtsgrundlage ist Art. 6 Abs. 1 lit. f DSGVO, das berechtigte Interesse ist die Beantwortung Ihrer Rückmeldung.</p>

  <h2>8. Ihre Rechte</h2>
  <p>Sie haben das Recht auf Auskunft (Art. 15 DSGVO), Berichtigung (Art. 16), Löschung (Art. 17), Einschränkung der Verarbeitung (Art. 18) und Widerspruch gegen die Verarbeitung (Art. 21). Wenden Sie sich dafür an die oben genannte E-Mail-Adresse.</p>
  <p>Sie können sich außerdem bei einer Datenschutz-Aufsichtsbehörde beschweren, zum Beispiel bei <?= k_text('aufsicht', 'der oder dem Landesbeauftragten für Datenschutz') ?>.</p>

  <p class="stand">Stand: November 2026 · <a href="../impressum/">Impressum</a></p>
</main>
</body>
</html>
