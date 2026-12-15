/* Aufgaben für die Gameshow. Alle Texte selbst geschrieben.
   Arten: quiz ("Frage|Lösung"), summen (Lied), pantomime, zeichnen, erklaeren (Begriff), aufzaehlen, mitmachen.
   summen, pantomime, zeichnen und erklaeren sind geheim: Nur wer dran ist, sieht den Begriff. */
window.SHOW_AUFGABEN = {
  weihnachten: {
    quiz: [
      "Wie viele Kerzen hat ein Adventskranz meistens?|4",
      "An welchem Tag ist Heiligabend?|Am 24. Dezember",
      "Wie heißt das Rentier mit der roten Nase?|Rudolph",
      "Welches Fest feiert man am 6. Dezember?|Nikolaus",
      "Wie viele Türchen hat ein Adventskalender meistens?|24",
      "In welcher Stadt wurde Jesus laut Bibel geboren?|In Bethlehem",
      "Wie heißen die Heiligen Drei Könige?|Caspar, Melchior und Balthasar",
      "Was bedeutet das Wort „Advent“?|Ankunft",
      "Wie viele Tage hat der Dezember?|31",
      "Welcher Baum wird in Deutschland am häufigsten als Weihnachtsbaum gekauft?|Die Nordmanntanne",
      "Wie heißt Weihnachten auf Englisch?|Christmas",
      "Wie sagt man „Frohe Weihnachten“ auf Französisch?|Joyeux Noël",
      "Wie sagt man „Frohe Weihnachten“ auf Spanisch?|Feliz Navidad",
      "Nenne eine Zutat, die in einen Christstollen gehört.|z. B. Rosinen, Mandeln, Zitronat, Butter, Puderzucker",
      "Wie heißt der geizige Mann in Charles Dickens’ „Eine Weihnachtsgeschichte“?|Ebenezer Scrooge",
      "Wann beginnt laut Kalender der Winter?|Am 21. oder 22. Dezember",
      "Ein Adventskalender hat 24 Türchen. 9 sind schon offen. Wie viele sind noch zu?|15",
      "Ein Päckchen kostet 6 € Porto. Wie viel kosten 4 Päckchen?|24 €",
      "Wie viele Zacken hat ein Schneekristall?|6",
      "Wie heißt der Schutzheilige, der Geschenke in Stiefel steckt?|Der heilige Nikolaus",
      "Was feiert man am 31. Dezember?|Silvester",
      "Aus welchem Material ist echtes Lametta früher gewesen?|Aus Metall (Stanniol, früher sogar Silber)",
      "Wie heißt das Weihnachtsgebäck aus Mandeln und Zucker, das man formen kann?|Marzipan",
      "Wie heißen die Tiere, die den Schlitten des Weihnachtsmanns ziehen?|Rentiere",
      "Welche Farbe haben Mistelbeeren?|Weiß",
      "Wie viele Sonntage hat die Adventszeit?|4"
    ],
    summen: [
      "O Tannenbaum", "Stille Nacht, heilige Nacht", "Jingle Bells", "Alle Jahre wieder", "Kling, Glöckchen, klingelingeling",
      "Lasst uns froh und munter sein", "Ihr Kinderlein, kommet", "Leise rieselt der Schnee", "Schneeflöckchen, Weißröckchen",
      "In der Weihnachtsbäckerei", "Last Christmas", "All I Want for Christmas Is You", "Feliz Navidad",
      "Rudolph the Red-Nosed Reindeer", "Let It Snow", "O du fröhliche", "Süßer die Glocken nie klingen",
      "We Wish You a Merry Christmas", "Morgen, Kinder, wird’s was geben", "Santa Claus Is Coming to Town"
    ],
    pantomime: [
      "Geschenk einpacken", "Plätzchen ausstechen", "Schneeballschlacht", "Weihnachtsbaum schmücken", "Schlittschuh laufen",
      "Schneemann bauen", "Rentier", "Kerzen auspusten", "Schlitten fahren", "Weihnachtsmann steckt im Schornstein fest",
      "Geschenk auspacken und enttäuscht sein", "Lichterkette entwirren", "Engel", "Wunschzettel schreiben",
      "Kinderpunsch trinken, der zu heiß ist", "Viel zu schweres Paket tragen", "Schnee schippen", "Nussknacker",
      "Auf Glatteis ausrutschen", "Lebkuchenhaus bauen"
    ],
    zeichnen: [
      "Schneemann", "Tannenbaum", "Stern", "Rentier", "Kerze", "Geschenk", "Lebkuchenmann", "Zuckerstange", "Schlitten",
      "Engel", "Adventskranz", "Schneeflocke", "Nussknacker", "Zipfelmütze", "Glocke", "Nikolausstiefel", "Iglu",
      "Pinguin", "Weihnachtsmarkt", "Handschuhe"
    ],
    erklaeren: [
      "Adventskalender", "Wunschzettel", "Lametta", "Christkind", "Plätzchen", "Wichteln", "Weihnachtsmarkt", "Mistelzweig",
      "Lebkuchen", "Schornstein", "Bescherung", "Krippenspiel", "Silvester", "Lichterkette", "Nordpol", "Marzipan",
      "Schneeballschlacht", "Geschenkpapier", "Rodelbahn", "Winterferien"
    ],
    aufzaehlen: [
      "Nenne 5 Dinge, die an einem Weihnachtsbaum hängen können.", "Nenne 4 Weihnachtslieder.", "Nenne 5 Plätzchensorten.",
      "Nenne 5 Kleidungsstücke für den Winter.", "Nenne 5 Wörter, in denen „Schnee“ steckt.",
      "Nenne 4 Tiere, die im Winter schlafen oder ruhen.", "Nenne 5 Dinge, die es auf dem Weihnachtsmarkt gibt.",
      "Nenne 3 Weihnachtsfilme.", "Nenne 6 Wörter mit W, die zu Weihnachten passen.", "Nenne 5 Geschenke, die nichts kosten.",
      "Sag „Frohe Weihnachten“ in 3 Sprachen.", "Nenne 5 Wintersportarten.", "Nenne 4 Dinge, die man für Plätzchen braucht.",
      "Nenne 5 Tiere, die im Schnee leben.", "Nenne alle Wintermonate."
    ],
    mitmachen: [
      "Die ganze Klasse singt die erste Strophe eines Weihnachtslieds. Du suchst es aus.",
      "Alle stehen auf und machen 10 Hampelmänner.", "Baut zu viert in 20 Sekunden einen Tannenbaum aus euren Körpern.",
      "Erzähle in 30 Sekunden die Geschichte vom Weihnachtsmann, der verschlafen hat.",
      "Sag deinem linken Nachbarn etwas Nettes.", "Schau 30 Sekunden ernst wie ein Schneemann. Die Klasse versucht, dich zum Lachen zu bringen.",
      "Alle flüstern gemeinsam bis 10, dann ruft ihr laut: „Frohe Weihnachten!“", "Dichte einen Reim auf „Kerze“.",
      "Zähle so schnell du kannst rückwärts von 24 bis 1.", "Finde in 30 Sekunden etwas Rotes, etwas Grünes und etwas Goldenes im Raum.",
      "Mach 15 Sekunden lang vor, wie ein Pinguin über das Eis watschelt.", "Die Klasse macht gemeinsam einen Schneesturm nach: erst leise, dann laut, dann leise."
    ]
  },

  klassenfest: {
    quiz: [
      "Wie viele Bundesländer hat Deutschland?|16", "Wie viele Minuten hat eine Schulstunde meistens?|45", "Wie viele Wochen hat ein Jahr?|52",
      "Welcher Planet ist der Sonne am nächsten?|Merkur", "Wie viele Beine hat eine Spinne?|8", "Was ist 7 · 8?|56",
      "Wie heißt die Hauptstadt von Italien?|Rom", "Wie viele Spieler einer Fußballmannschaft stehen auf dem Feld?|11",
      "Welches ist das größte Tier der Welt?|Der Blauwal", "Wie viele Kontinente gibt es?|7", "In welchem Jahr fiel die Berliner Mauer?|1989",
      "Wie heißt der längste Fluss in Deutschland?|Der Rhein", "Wie viele Ecken hat ein Sechseck?|6", "Welche Farbe entsteht aus Blau und Gelb?|Grün",
      "Was ist das Gegenteil von „laut“?|leise", "Wie viele Sekunden hat eine Stunde?|3.600", "Was ist schwerer: 1 kg Federn oder 1 kg Steine?|Beides gleich",
      "Wie viele Buchstaben hat das Alphabet (ohne ä, ö, ü und ß)?|26", "Wie heißt „Freundin“ auf Englisch?|friend",
      "Wie heißt der höchste Berg Deutschlands?|Die Zugspitze", "Wie viel Grad hat ein rechter Winkel?|90°", "Was ist die Hälfte von 150?|75",
      "Wie heißt die Hauptstadt von Deutschland?|Berlin", "Wie viele Tage hat ein Schaltjahr?|366", "Welches Tier legt Eier und hat einen Schnabel und Fell?|Das Schnabeltier"
    ],
    summen: [
      "Happy Birthday", "Alle meine Entchen", "Bruder Jakob", "Hänschen klein", "Ein Hoch auf uns", "We Will Rock You", "Macarena",
      "YMCA", "Seven Nation Army", "Waka Waka", "Viva la Vida", "Hey, Pippi Langstrumpf", "Die Biene Maja", "Die Vogelhochzeit",
      "Tage wie diese", "Fliegerlied (So ein schöner Tag)", "Ein Männlein steht im Walde", "Despacito", "Atemlos durch die Nacht", "Kopf, Schultern, Knie und Fuß"
    ],
    pantomime: [
      "Hausaufgaben vergessen und eine Ausrede erfinden", "Tafel wischen", "Klassenfoto", "Zeugnis bekommen und jubeln", "Seilspringen",
      "Lehrkraft beim Korrigieren", "Wecker klingelt, du willst nicht aufstehen", "Schultasche packen", "Bus verpassen", "Pizza essen",
      "Breakdance", "Selfie machen", "Torjubel", "Luftballon aufblasen, bis er platzt", "Limbo tanzen", "Gitarre spielen", "Kuchen backen",
      "Handy suchen", "Sportfest: Sackhüpfen", "In der Pause Fangen spielen"
    ],
    zeichnen: [
      "Schultasche", "Luftballon", "Torte", "Fußball", "Sonnenbrille", "Zeugnis", "Schultüte", "Pizza", "Turnhalle", "Bleistift", "Tafel",
      "Partyhut", "Discokugel", "Gitarre", "Pokal", "Eis am Stiel", "Klassenzimmer", "Schulbus", "Mikrofon", "Geburtstagskuchen"
    ],
    erklaeren: [
      "Pausenhof", "Hitzefrei", "Klassenfahrt", "Zeugnis", "Hausmeister", "Wandertag", "Kopierer", "Mensa", "Klassenbuch", "Sportfest",
      "Lieblingsfach", "Tafeldienst", "Schulglocke", "Radiergummi", "Spickzettel", "Elternabend", "Stundenplan", "Abschlussfeier",
      "Klassensprecher", "Hausaufgaben"
    ],
    aufzaehlen: [
      "Nenne 6 Schulfächer.", "Nenne 5 Dinge aus deinem Mäppchen.", "Nenne 5 Partyspiele.", "Nenne 4 Sportarten mit Ball.",
      "Nenne alle Monate mit 31 Tagen.", "Nenne 5 Lehrkräfte unserer Schule.", "Nenne 5 Dinge, die man für ein Picknick braucht.",
      "Nenne 3 schöne Erinnerungen an dieses Schuljahr.", "Nenne 5 Eissorten.", "Nenne 6 Tiere, die mit K beginnen.",
      "Nenne 5 Musikinstrumente.", "Nenne 5 Berufe, die es an einer Schule gibt.", "Nenne 4 Brettspiele.",
      "Nenne 5 Wörter, die sich auf „Fest“ reimen.", "Nenne 5 Dinge, die zu einer Party gehören."
    ],
    mitmachen: [
      "Stellt euch in 60 Sekunden nach Geburtstag sortiert auf, ohne zu sprechen.", "Alle machen zusammen eine La-Ola-Welle.",
      "Klatsch einen Rhythmus vor. Die ganze Klasse klatscht ihn nach.", "Erzähle dein lustigstes Erlebnis aus diesem Schuljahr in 30 Sekunden.",
      "Tanze 15 Sekunden wie ein Roboter.", "Sag das ABC rückwärts von Z bis K.", "Alle, die heute etwas Blaues tragen, stehen auf und verbeugen sich.",
      "Mach der ganzen Klasse ein Kompliment.", "Spiel 20 Sekunden Luftgitarre zu einem Lied, das die Klasse summt.",
      "Steh 10 Sekunden auf einem Bein, mit geschlossenen Augen.", "Stellt euch nach Körpergröße sortiert auf, ohne zu sprechen.",
      "Die Klasse macht gemeinsam einen Trommelwirbel auf den Tischen."
    ]
  },

  ferien: {
    quiz: [
      "Wie heißt der größte Ozean der Welt?|Der Pazifik", "In welchem Land steht der Eiffelturm?|In Frankreich",
      "Welche zwei Meere liegen im Norden Deutschlands?|Nordsee und Ostsee", "Wie heißt die Hauptstadt von Spanien?|Madrid",
      "Bei wie viel Grad kocht Wasser auf Meereshöhe?|Bei 100 °C", "Was bedeutet „LSF“ auf der Sonnencreme?|Lichtschutzfaktor",
      "Wie viele Tage hat der August?|31", "Auf welcher Insel liegt die Stadt Palma?|Auf Mallorca", "Wie nennt man Ebbe und Flut zusammen?|Gezeiten",
      "Welches Meerestier hat 8 Arme?|Der Krake (Oktopus)", "Wie heißt der höchste Berg der Alpen?|Der Mont Blanc", "Welche Währung hat Italien?|Den Euro",
      "Was ist schneller: Licht oder Schall?|Licht", "Wie heißt „Strand“ auf Englisch?|beach", "Wie heißt die Hauptstadt der Türkei?|Ankara",
      "Wie heißt die Hauptstadt von Griechenland?|Athen", "Eine Kugel Eis kostet 1,50 €. Wie viel kosten 4 Kugeln?|6 €",
      "Ein Flug startet um 9:30 Uhr und dauert 2 Stunden 45 Minuten. Wann landet er?|Um 12:15 Uhr",
      "Wie heißt das Land mit der Form eines Stiefels?|Italien", "Wie viele Wochen haben die Sommerferien in NRW?|6",
      "Wie heißt der längste Fluss der Welt?|Der Nil (manche Messungen: Amazonas)", "Welcher Stern ist der Erde am nächsten?|Die Sonne",
      "Was braucht man, um in ein Land außerhalb der EU zu reisen?|Einen Reisepass", "Wie heißt die Hauptstadt von Kroatien?|Zagreb",
      "Wie viele Monate haben 30 Tage?|4 (April, Juni, September, November)"
    ],
    summen: [
      "Mamma Mia", "Happy", "Dance Monkey", "Summer of ’69", "La Bamba", "Barbie Girl", "Hakuna Matata", "Unter dem Meer (Arielle)",
      "Probier’s mal mit Gemütlichkeit", "Bella Ciao", "Yellow Submarine", "Wannabe", "Shape of You", "Freed from Desire",
      "Ein Schiff wird kommen", "Wind of Change", "Waterloo", "Uptown Funk", "Pirates of the Caribbean (Titelmelodie)", "Livin’ la Vida Loca"
    ],
    pantomime: [
      "Sandburg bauen", "Sonnencreme auftragen", "Langsam ins kalte Wasser gehen", "Koffer packen, der nicht zugeht", "Surfen",
      "Eis essen, das schnell schmilzt", "Zelt aufbauen", "Qualle ausweichen", "Fahrrad fahren", "Angeln", "Tauchen", "Sonnenbrand haben",
      "Mückenstich", "Frisbee werfen", "Achterbahn fahren", "Wasserrutsche", "Im Flugzeug starten", "Kanu fahren", "In der Hängematte schaukeln",
      "Barfuß über heißen Sand laufen"
    ],
    zeichnen: [
      "Sonne", "Palme", "Sandburg", "Eis", "Leuchtturm", "Segelboot", "Muschel", "Koffer", "Flugzeug", "Zelt", "Wassermelone", "Krabbe",
      "Sonnenschirm", "Rettungsring", "Fisch", "Insel", "Achterbahn", "Wohnmobil", "Delfin", "Berg mit Gipfelkreuz"
    ],
    erklaeren: [
      "Sonnencreme", "Campingplatz", "Reisepass", "Freibad", "Liegestuhl", "Postkarte", "Wohnmobil", "Strandkorb", "Schnorchel", "Flughafen",
      "Heimweh", "Ausschlafen", "Ferienlager", "Freizeitpark", "Sonnenuntergang", "Hitzewelle", "Rucksack", "Ebbe", "Souvenir", "Wasserpistole"
    ],
    aufzaehlen: [
      "Nenne 6 Dinge, die in den Koffer gehören.", "Nenne 5 Länder in Europa.", "Nenne 5 Meerestiere.", "Nenne 5 Sportarten im Wasser.",
      "Nenne 4 Inseln.", "Nenne 5 Obstsorten aus warmen Ländern.", "Nenne 5 Städte in Deutschland.", "Nenne 4 Verkehrsmittel für eine Reise.",
      "Nenne 5 Dinge, die man am Strand findet.", "Nenne 3 Flüsse in Deutschland.", "Sag „Hallo“ in 4 Sprachen.", "Nenne 5 Hauptstädte.",
      "Nenne 5 Dinge, die man im Freibad sieht.", "Nenne 4 Länder, die an Deutschland grenzen.", "Nenne 5 Fahrgeschäfte im Freizeitpark."
    ],
    mitmachen: [
      "Zeig deinen besten Sprung ins Wasser, natürlich trocken.", "Erzähle in 30 Sekunden, wohin deine Traumreise geht.",
      "Alle machen 20 Sekunden lang Wellen mit den Armen.", "Mach 15 Sekunden Hula-Hoop ohne Reifen.",
      "Stellt euch nach Schuhgröße sortiert auf, ohne zu sprechen.", "Der Boden ist Lava! Alle halten 10 Sekunden die Füße hoch.",
      "Die Klasse macht ein Sommergewitter nach: Regen, Donner, Sonne.", "Nenne in 20 Sekunden so viele Länder wie möglich.",
      "Mach eine Möwe nach, die Pommes klaut.", "Sag einen Satz in einer Sprache, die du sprichst. Die Klasse rät, was er bedeutet.",
      "Zeig 15 Sekunden lang, wie man im Urlaub entspannt. Die Klasse macht es nach.", "Mach vor, wie ein Krebs seitwärts über den Strand läuft."
    ]
  }
};
