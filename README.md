# 🎄 HA Christmas Mode PRO

Animerede kravlenisser, sne og julelys til hele Home Assistant-dashboardets skærmområde.

## Funktioner

- 🪜 Nisser klatrer langs venstre og højre kant af **hele dashboardet**
- 🧝 Nisser hænger ned fra toppen af dashboardet
- 🎁 Nisser dukker op og forsvinder flere steder på skærmen
- ❄️ Animeret snefald
- 🎄 Granguirlander med større blinkende julelys langs **hele skærmens yderkant** (ikke rundt om hvert kort)
- 📅 Frit valg af årlig start- og slutdato (også over nytår), standard **1. december til og med 6. januar**
- 🎛️ Indstillinger direkte på dashboardet med et særligt kontrolkort
- 💾 Gemmer indstillinger lokalt i browseren
- ♿ Respekterer `prefers-reduced-motion`

## Installation med HACS

1. Åbn **HACS** i Home Assistant.
2. Åbn menuen med de tre prikker **⋮** → **Custom repositories / Brugerdefinerede repositories**.
3. Indtast `https://github.com/allan2620/ha-christmas-mode-pro`.
4. Vælg **Dashboard** som type, og tilføj.
5. Find **HA Christmas Mode PRO** i HACS, og vælg **Download**.
6. **Genindlæs browseren helt** (Ctrl+F5), så modulet indlæses.

HACS tilføjer normalt JavaScript-ressourcen til Lovelace automatisk. Hvis det ikke sker, tilføj under **Indstillinger → Dashboards → Ressourcer** (visuelt afhængigt af din Home Assistant-version):

```text
/hacsfiles/ha-christmas-mode-pro/ha-christmas-mode-pro.js
```

Vælg **JavaScript module**. Brug kun én ressourcehenvisning, og **tilføj ikke også** en `frontend.extra_module_url` til denne fil.

### Tilføj PRO-kontrolpanelet

Vælg **Rediger dashboard → Tilføj kort → Manuelt**, og indsæt:

```yaml
type: custom:christmas-pro-card
```

Tryk **Test nu** for at aktivere juleeffekterne uden for sæsonen. Tryk **Nulstil** for igen at aktivere automatisk juleperiode.

## Standardindstillinger

| Indstilling | Standard |
| --- | --- |
| Aktiveret | Ja |
| Automatisk juleperiode | Ja |
| Klatrende, hængende og skjulte nisser | Ja |
| Sne | Ja, 30 snefnug |
| Julelys | Ja |
| Antal nisser | 6 |
| Hastighed | 1x |
| Placering | Både kort og dashboard |
| Kort-nisser | Alle synlige kort (standard) |
| Granguirlander | Ja |
| Startdato | 1. december |
| Slutdato | 6. januar |
| Små julelys | 7 px (justerbar 3–14 px) |
| Nissestørrelse | 40 px |

## Begrænsninger

- Indstillinger gemmes **pr. browser/enhed**, ikke centralt i Home Assistant.
- Effekterne er dekorative; de opfanger ikke klik og ændrer ikke eksisterende kort.
- Gemmenisser bruger en simuleret animationsbevægelse og er ikke fysisk skjult bag et kort.
- Kort med utilgængeligt (lukket) Shadow DOM kan ikke dekoreres.
- Julelys placeres på kanterne af **den synlige skærm**. Ved rulning ligger rammen fast, mens kravlenisser bevæger sig i hele visningsområdet.
- Nisser kan nu både placeres på dashboardet og langs individuelle kort.
- Der kan være forskelle mellem Home Assistant-versioner og dashboards.
- **Ikke endnu testet på en faktisk Home Assistant-installation.** Test gerne i en almindelig browser først.

## Manuel installation (alternativ)

Kopiér `ha-christmas-mode-pro.js` til `/config/www/` og opret én JavaScript module-ressource:

```text
/local/ha-christmas-mode-pro.js
```

## Opdateringer

Opdater via HACS, og genindlæs browseren. Fjern eventuelle gamle julemoduler fra dine dashboardressourcer for at undgå dobbelte animationer.

## Versionsnummer

v1.4.0

## Ændringer i v1.1.0

- Julelys på skærmens fire yderkanter frem for på hvert kort.
- Større pærer og ny skyder **Julelysstørrelse (12–42 px)**.
- Nisser klatrer langs dashboardets kanter og bevæger sig på tværs af skærmen.
- Genindlæs browseren helt efter opdateringen; en tidligere gemt konfiguration får automatisk standardværdien 22 px for nye pærer.

## Nyheder i v1.4.0

- Vælg **Både kort og dashboard**, **Kun på kort** eller **Kun på dashboard** på kontrolkortet.
- Kort-nisser kan klatre op ad kortets side, hænge fra toppen eller titte frem ved kanten.
- Separat skyder til **Antal kort-nisser** (0–15) og **Antal nisser på dashboard** (0–15).
- Julelys vises stadig kun langs hele skærmens yderkant.
- Flytning og scrolling af kort opdaterer placeringen af kort-nisserne.
- Ældre browserindstillinger bevares, mens nye indstillinger får standardværdier.

**Opdatering:** HACS kan kræve Gen-download, hvis der ikke er oprettet en separat GitHub-release. Genindlæs derefter browseren helt.

## Nyheder i v1.4.0

- **Startdato og slutdato** kan vælges direkte i dashboardkortet. Det valgte måned/dag-par gentages automatisk hvert år. Det kan krydse nytår; begge dage er inklusive.
- **Granguirlander med farvede blinkende julepærer** rundt om hele skærmens yderkant, slå dem til eller fra i kortet. Julelys har sin egen til/fra-indstilling.
- **Kravlenisser på alle synlige kort** er standard. Hvert synligt kort får en klatrende nisse, når både kortplacering, Kravlende nisser og Alle synlige kort er aktive. Scrolling opdager nye kort automatisk. Visse specialkort kan ikke registreres.
- Fravælg **Kravlenisser på alle synlige kort** for at bruge den gamle skyder med antal kort-nisser.
- Indstillinger gemmes fortsat **lokalt pr. browser/enhed**, ikke mellem forskellige enheder.

Ved **Test nu** slås datoafgrænsningen fra, så effekterne vises med det samme. Aktivér **Automatisk datoperiode** igen efter testen.

## Nyheder i v1.4.0

- Granguirlanderne bruger nu detaljerede SVG-grankviste med nåle, forskellige grønne nuancer og mørke grene, i stedet for en flad farvet stribe.
- Små, diskrete, varme hvide/guld lys tæt mellem grangrenene; størrelse kan justeres fra **3 til 14 px** (standard 7 px).
- Gran og lys kan fortsat slås til/fra hver for sig.
- Gamle indstillinger for store pærer omregnes til den nye standardstørrelse.
- Kravlenisser på alle synlige kort og egne start-/slutdatoer er bevaret.

**Bemærk:** Effekten er en SVG-illustration og ikke et fotografi af ægte gran. Funktionerne er ikke testet på et faktisk Home Assistant-dashboard endnu.
