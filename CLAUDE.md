# Receptensite Michiel – overdracht (stand 06-12-2026)

Je neemt het werk aan mijn receptensite over. Communiceer altijd in het Nederlands, ook na lang technisch werk.

## Eerst doen
1. Doe een `git pull` op main, zodat je met de nieuwste versie werkt (de GitHub Action en de geplande taken pushen zelf ook).
2. Lees _wachtlijst/README.md en firestore.rules: daar staan de volledige regels en de geschiedenis.
3. Geef me een kort overzicht van de open punten (onderaan) en vraag waaraan ik wil werken. Begin niet zelf.

## Basis
- Site: https://michielpaesen.github.io/recepten/ (Jekyll op GitHub Pages; push naar main = publiceren, build duurt ±2 min)
- Repo: michielpaesen/recepten. NOOIT de repo "test" gebruiken.
- Lokale kopie staat in OneDrive (04 Claude\recepten): niet tegelijk op twee computers in deze map werken.
- Firebase-project recepten-d1c0a (Firestore, publiek leesbaar). Sinds 06-12-2026 is Michiels persoonlijke gmail de enige eigenaar van het project (het schoolaccount is verwijderd). De ingebouwde browser van de Claude-app moet in de console met die gmail aangemeld zijn (het nummer /u/<n>/ in de console-URL kan verschillen: kies het account met toegang). Is de sessie verlopen of staat er een ander account, dan meldt Michiel zelf aan. Claude vult nooit wachtwoorden in.

## Werkafspraken
- Michiel wil zo weinig mogelijk zelf doen: wat Claude zelf kan (pushen na akkoord, Firebase-regels publiceren, controleren) doet Claude zelf, en vraagt Michiel enkel wat echt niet anders kan (aanmelden, keuzes, goedkeuring).
- Visuele wijzigingen: EERST voorbeelden tonen, Michiel keurt goed, PAS DAN publiceren (pushen).
- Recepten: titel in de oorspronkelijke taal; ingrediënten en bereiding vertaald naar het Nederlands met de noot "> Vertaald uit het Engels." (of Frans, ...).
- Niets verzinnen: geen bereiding of hoeveelheden die niet in de bron staan. Geen bereiding te vinden → leeg laten of enkel bronlink + foto.
- Vult Claude toch iets aan: bovenaan "⚠️ Nakijken voor je begint" en achter elke aangevulde stap "(aangevuld door Claude)".
- Recepten met alleen een bronlink blijven zo (link + foto), niet zelf invullen.
- Klantenkaarten blijven per toestel (localStorage), nooit in Firestore.
- Op het einde van een werksessie: open punten in dit bestand bijwerken.

## Structuur
- Eén recept = _recepten/<slug>.md met front matter: title, bron, afbeelding, porties, tijd, tags, bord, toegevoegd (+ optioneel pin, eigen_id, link_id), daarna "## Ingrediënten" (lijst) en "## Bereiding" (genummerd).
- _config.yml: borden: (slug + naam), groepen: (8 groepen met hun borden), filters: (enkel nog voor het weekmenu). Nieuw bord = toevoegen aan borden: EN aan een groep. Nu 75 borden.
- Bestandsnamen/URL's van bestaande recepten niet wijzigen (weekmenu en favorieten verwijzen ernaar).
- Firestore: favorieten/gedeeld, verborgen/gedeeld, bordwissel/gedeeld, lijstje/{gedeeld|kruidvat|action}, weekmenu/<maandag> (dagen + optioneel middag), lijstje/gedeeld, eigen/<id> (formulier), links/<id> (geplakte links), pdfs/<id> + pdfdelen/<id>-<nr> (geüploade pdf's, base64 in stukjes van max 750 000 tekens, max 10 MB). Aanpassen/wissen van eigen, links, pdfs en pdfdelen mag niet volgens de regels. Gewijzigde firestore.rules publiceert Claude zelf, mee met de push: in de ingebouwde browser naar de console → Firestore → tabblad Rules (rechtstreekse URL's verwijzen door naar het overzicht, dus via Data → Rules klikken), alles selecteren, nieuwe regels plakken als paste-event (niet typen: de editor zet anders extra inspringingen), controleren dat de tekst gelijk is aan het bestand, Publish. Daarna nakijken met de REST-API (nieuwe verzameling leesbaar = 200).
- Belangrijke bestanden: index.html (startpagina), weekmenu.html, boodschappen.html, toevoegen.html, eigen.html, klantenkaarten.html, _layouts/default.html (kop + menu), assets/style.css, assets/lijstje.js, week.js, db.js, zoek.json (volledige zoektekst, pas geladen als er op de startpagina gezocht wordt).
- Zonder bereik (20-12): assets/lijstje.js onthoudt wijzigingen als {sleutel: {t, item|null}} en verstuurt ze later; een latere wijziging op het andere toestel wint. assets/week.js voegt per dag samen via een transactie.
- Maten in recepten: ml en g, geen cups/oz/lb (240 ml per cup, 28,35 g per oz, afgerond op 5).
- Dit bestand (CLAUDE.md) staat in exclude: van _config.yml en komt dus niet op de site.

## Wat er op de site staat
- Recepten staan overal met de nieuwste bovenaan (veld `toegevoegd: "JJJJ-MM-DDTUU:MM:SSZ"`, UTC; zelfde datum = alfabetisch; zonder veld = helemaal bovenaan). scripts/datum_toevoegen.py vult het veld in (datum van de commit die het recept toevoegde, anders nu) en draait mee in de GitHub Action, dus nieuwe recepten hoeven het niet zelf te krijgen. Op 29-11-2026 kregen de Pinterest-imports met terugwerkende kracht de pindatum (dag waarop Britt pinde, via BoardFeedResource met field_set_key "grid_item": `created_at` werkt zonder login): 785 gekoppeld op foto/link; 446 zonder pin (vooral Instagram) staan op "2000-01-01T00:00:00Z" = onderaan (Michiel wil geen Instagram-postdatum). Recepten met eigen_id/link_id houden hun sitedatum.
- Startpagina: zoekbalk + per groep fototegels per bord met aantal (bordfoto wordt in de browser gekozen: topper eerst). Tik op tegel → #<bord>. Ook #groep-<slug>, #favorieten, #verwijderd.
- Menu (☰ Menu, tegels MET symbolen): In huis, Weekmenu, Boodschappenlijstje, Klantenkaarten, Favorieten, Verwijderde recepten, Recept toevoegen.
- Weekmenu: standaard enkel avond, "+ Middag" optioneel, 🎲 (slaat gerechten over die in de 3 weken ervoor of erna gepland staan), vanaf een receptpagina plannen tot 4 weken (deze week + 3), zelf ingetypte gerechten (tellen niet mee in top 20/historiek). De knop naar het boodschappenlijstje neemt enkel recepten MET ingrediënten mee.
- Invulveld boodschappenlijstje (11-12-2026): blijft bovenaan staan (sticky), eigen voorstelknoppen i.p.v. de datalist van de browser (preventDefault op pointerdown/mousedown houdt het toetsenbord open); Soort en Hoeveel verschijnen zodra het veld actief is. Geen zichtbare paginatitel, tabs op één rij.
- Winkellijstjes (06-12-2026): op /boodschappen/ drie tabs: Boodschappen (lijstje/gedeeld), Kruidvat en Action (lijstje/kruidvat, lijstje/action; één groep, geen categorieën, geen receptkoppeling). Tab = #kruidvat / #action, window.LIJST_NAAM stuurt lijstje.js.
- Recept verplaatsen (06-12-2026): ✏️-knop op elke kaart + keuzelijst op de receptpagina. Opslag in Firestore bordwissel/gedeeld ({map: {receptlink met | i.p.v. / en .: bordslug}}), via window.Bord in assets/lijst.js. Receptbestanden blijven ongewijzigd; index.html gebruikt bordVan(k).
- Startpagina: rij "Laatst toegevoegd" (12 nieuwste, op `toegevoegd`) boven de bordtegels.
- Boodschappenlijstje: tegels in Bring!-stijl (rood = te kopen, groen = recent), enkel tekst, geen symbolen; elk woord op een eigen regel, nooit afgebroken (een te lang woord wordt kleiner gezet).
- Klantenkaarten: enkel Aldi (QR uit screenshot, groot op wit scherm, scherm blijft aan).
- Recept toevoegen: bovenaan "Plak een link", daaronder "of" + knop "Kies een pdf" (één recept of een heel boekje), dan de wachtlijst (pdf's met label PDF); daaronder inklapbaar formulier om zelf een recept in te vullen.

## Automatisering
- GitHub Action .github/workflows/eigen-recepten.yml (elk halfuur, :07 en :37):
  - scripts/eigen_naar_repo.py: formulierrecepten (Firestore eigen) → _recepten/ met eigen_id en tag "eigen recept".
  - scripts/links_ophalen.py: geplakte links → _wachtlijst/<id>.json; status in _data/links.json (opgehaald / browser / mislukt / klaar). Instagram krijgt meteen status "browser" (Instagram blokkeert GitHub en de cloud).
  - scripts/pdfs_ophalen.py: geüploade pdf's → _wachtlijst/<id>.pdf + .json (tekst via pypdf); status in _data/links.json met "pdf" i.p.v. "url".
- .github/workflows/controle-site.yml + scripts/controle_site.sh (na elke publicatie: bij een push naar main, en opgeroepen door de twee andere workflows na hun eigen push): wacht tot de nieuwe versie gebouwd is, kijkt of de hoofdpagina's en assets niet leeg binnenkomen (op 13-12-2026 publiceerde GitHub Pages na een "geslaagde" build bestanden van 0 bytes) en vraagt dan zelf een nieuwe Pages-build. Blijft het leeg, dan faalt de run (mail van GitHub). Nieuwe hoofdpagina of nieuw script in assets = toevoegen aan BESTANDEN in het script. Een nieuwe workflow die pusht moet zelf `gh workflow run controle-site.yml` oproepen. Met de hand herbouwen: `gh api -X POST repos/michielpaesen/recepten/pages/builds`.
- Geplande Claude-taken:
  - "Receptlinks verwerken": dagelijks 20:38, in de cloud → links en pdf's met status "opgehaald" worden recepten (pdf: elk recept apart, foto enkel uit de pdf).
  - "Instagram-links verwerken": dagelijks 20:52, op Michiels computer via de ingebouwde browser van de Claude-app → status "browser". Sinds 19-12-2026 een lokale taak (instagram-recepten-verwerken) op de pc AGNLKR-BF2HGS3; app dicht = loopt later. De oude cloudtaak met dezelfde naam (vastgehangen aan de pc AGNLLN-DFTYDS3, stilgevallen op 26-11 met "device_absent") blijft uit. Zonder Python/ImageMagick op die pc worden de foto’s .jpg (480×360).
- .github/workflows/bronnen-ophalen.yml + scripts/bronnen_ophalen.py: bulkimport van bronsites (_import/pins.json → _import/bronnen.json). De cloud van Claude kan receptsites niet zelf bereiken; Claude Code op de computer wel.

## Lessen uit eerder werk
- Geen Liquid-filters met where/where_exp per bord in index.html: de build werd zo traag dat GitHub Pages afbrak. Ook geen '{}' binnen {{ }}.
- Klassenamen niet hergebruiken tussen pagina's (.kaart van klantenkaarten brak zoeken en favorieten).
- Pinterest zonder login geeft max ±50 pins per bord. Alle pins ophalen kan ingelogd via /resource/BoardFeedResource/get/ (Britts account). Op 06-11 zijn alle 1101 pins van de 81 eetborden nagekeken.

## Open punten
- Review (19-12) met gesimuleerd panel: https://claude.ai/artifact/7vsaEYNxTMqQM1tfy1Ajr5 (18 punten). Op 20-12 hersteld: weekmenu past op de gsm, gewiste gegevens komen niet meer terug (enkel onbevestigde wijzigingen worden opnieuw verstuurd, sleutels *-wacht in localStorage), fotoveld/bron-lek gedicht.
  Review ronde 1 (20-12): zoeken (accenten, meerdere woorden, terugknop), snellere startpagina, offline afvinken, namen op het lijstje, weekmenu samenvoegen, cups/oz, dobbelsteen enkel met ingrediënten (uit te zetten), veiligheidsregel voor avondtaken (_wachtlijst/README.md).
  Review ronde 2 (21-12): kookstand op de receptpagina (knop 👩‍🍳, stappen één voor één, scherm blijft aan), contrast donkere modus, tikdoelen 44 px, verplaatssymbool ⇄, 7 kapotte foto's lokaal in assets/fotos/ (5 blijven kapot: solo.be 404 x2, delhaize, loontjekookt, i2.wp.com; die worden nu netjes verborgen).
  Database blijft bewust open (keuze 20-12: enkel avondtaken afschermen). Review is hiermee afgewerkt.
- Instagram (19-12): eerste avondrun van de lokale taak instagram-recepten-verwerken nakijken. De oude cloudtaak op claude.ai wissen (niet terug aanzetten, anders verwerken twee taken dezelfde links).
- Boodschappenlijstje (11-12): nog op de gsm nakijken of het toetsenbord blijft staan bij het tikken op een voorstel en of het invulveld bovenaan blijft. Voorgesteld maar niet gekozen: één invulveld, ongedaan maken, offline afvinken, sneller van winkel wisselen.
0. Pdf-upload (11-11): regels staan live. Nog te doen: één echte test-pdf uploaden en de avondverwerking nakijken.
1. Voorstel wacht op goedkeuring: in het venster "Op boodschappenlijstje" (vanuit het weekmenu) een geel blok "Niet meegenomen (geen ingrediënten)" met per gerecht de reden (zelf ingetypt / enkel een link). Voorbeeld: https://claude.ai/artifact/PopxHsBU4P84Q4ut6nMQxn
2. De Aldi-kaart aan de kassa testen.
3. Eventueel extra winkels bij Klantenkaarten.
4. Nieuwe pins van Britt komen niet vanzelf op de site: plakken op "Recept toevoegen" of de borden opnieuw laten vergelijken.
