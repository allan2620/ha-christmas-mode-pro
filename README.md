# 🎄 HA Christmas Mode PRO

Animerede kravlenisser, sne og julelys til hele Home Assistant-dashboardets skærmområde.

## Funktioner

- 🪜 Nisser klatrer langs venstre og højre kant af **hele dashboardet**
- 🧝 Nisser hænger ned fra toppen af dashboardet
- 🎁 Nisser dukker op og forsvinder flere steder på skærmen
- ❄️ Animeret snefald
- 🎄 Større blinkende julelys langs **hele skærmens yderkant** (ikke rundt om hvert kort)
- 📅 Valgfri årlig start- og slutdato (standard **1. december til og med 6. januar**)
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
| Kort-nisser | 5 |
| Julelysstørrelse | 22 px |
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

v1.2.1

## Ændringer i v1.1.0

- Julelys på skærmens fire yderkanter frem for på hvert kort.
- Større pærer og ny skyder **Julelysstørrelse (12–42 px)**.
- Nisser klatrer langs dashboardets kanter og bevæger sig på tværs af skærmen.
- Genindlæs browseren helt efter opdateringen; en tidligere gemt konfiguration får automatisk standardværdien 22 px for nye pærer.

## Nyheder i v1.2.1

- Vælg **Både kort og dashboard**, **Kun på kort** eller **Kun på dashboard** på kontrolkortet.
- Kort-nisser kan klatre op ad kortets side, hænge fra toppen eller titte frem ved kanten.
- Separat skyder til **Antal kort-nisser** (0–15) og **Antal nisser på dashboard** (0–15).
- Julelys vises stadig kun langs hele skærmens yderkant.
- Flytning og scrolling af kort opdaterer placeringen af kort-nisserne.
- Ældre browserindstillinger bevares, mens nye indstillinger får standardværdier.

**Opdatering:** HACS kan kræve Gen-download, hvis der ikke er oprettet en separat GitHub-release. Genindlæs derefter browseren helt.

## Ændringer i v1.2.1

- Gendannet alle juleanimationer og design fra v1.2.0, inklusive julelys langs skærmens yderkant og valget mellem nisser på kort, dashboard eller begge steder.
- To datofelter i PRO-kontrolkortet til **Startdato** og **Slutdato**.
- Den valgte måned og dag bruges automatisk hvert år; både start- og slutdato er inkluderet. Perioder hen over nytår understøttes.
- Standard er 1. december til 6. januar. **Test nu** viser animationerne uanset sæsonen; slå **Automatisk datoperiode** til igen efter test.
- De nye granguirlander fra 1.3/1.4 og indstillingen om nisser på alle synlige kort er ikke med.

Opdater med **Gen-download** i HACS og genindlæs siden helt. Lokal konfiguration fra tidligere versioner bevares, hvor indstillingerne stadig findes.
