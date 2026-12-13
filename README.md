# 🛷 Tomtens jorden-runt-resa – Julquiz

En julquiz i fem stopp för upp till **8 spelare**. Den körs som en webbapp via GitHub Pages och kan installeras som app (PWA) på dator, surfplatta och mobil.

| Stopp | Område | Upplägg |
|---|---|---|
| 🚩 1 | Flaggor | *Vilket land landar släden i?* – ibland väljer man land till en flagga, ibland flagga till ett land |
| 🏛️ 2 | Huvudstäder | *Paketadresserna* – se upp för städer som är stora men inte huvudstäder |
| 🧮 3 | Matematik (åk 7–9) | *Tomteverkstadens kris* – matteproblem med julinramning |
| ⭐ 4 | Kända personer | *Vem är jag?* – tre ledtrådar ger 300, 200 eller 100 p |
| 📜 5 | Historia | *Tidsmaskinen* – frågorna kommer i tidsordning |

Frågebanken har **97 frågor** med fem svarsalternativ var. Varje spel slumpar fram 1–5 frågor per stopp, alltså högst 25 frågor. Ordningen på svarsalternativen blandas också varje gång.

## Spellägen

- **📺 Storbild:** frågan visas på tv:n eller projektorn. En spelledare klickar in vad varje spelare svarar. Läget fungerar helt utan internet.
- **📱 Turordning:** en telefon eller surfplatta går runt. Varje spelare svarar i hemlighet och sedan visas facit för alla.
- **📡 Egen mobil:** tv:n är värd och visar en rumskod och en QR-kod. Spelarna öppnar samma webbadress i mobilen, väljer *Gå med i ett spel* och svarar där. Läget kräver internet. Anslutningen går direkt mellan enheterna (WebRTC) via den kostnadsfria tjänsten PeerJS, så ingen egen server behövs.

**Poäng:** rätt svar ger 100 p. Med timer i lägena Turordning och Egen mobil får snabba svar upp till 50 p i tidsbonus.

**Jokrar:** varje spelare har en av varje.
- 🎁 **Dubbla poäng** gäller i alla lägen.
- ✂️ **50/50** tar bort två fel svar.
- ❄️ **Frys** ger en motståndare halva tiden på nästa fråga.

50/50 och Frys finns bara i Turordning och Egen mobil. Frys kräver dessutom att timern är på.

Efter varje stopp visas ställningen. I slutet blir det prispall med konfetti och **diplom att skriva ut**, ett A4-ark per spelare.

## Publicera på GitHub Pages

1. Skapa ett nytt **publikt** repo på GitHub, till exempel `Julquiz`.
2. Välj **Add file → Upload files** och dra in *alla* filer från zip-arkivet. Lägg dem direkt i roten, utan undermapp. Klicka på **Commit changes**.
3. Gå till **Settings → Pages**. Under *Build and deployment* väljer du **Deploy from a branch**, sedan `main` och `/ (root)`, och klickar på **Save**.
4. Efter en minut eller två ligger quizet på `https://<användarnamn>.github.io/Julquiz/`.

### Installera som app
- **Dator (Chrome/Edge):** klicka på installationsikonen i adressfältet eller på knappen *📲 Installera som app* på startsidan.
- **Android:** öppna menyn ⋮ och välj **Installera app** eller **Lägg till på startskärmen**.
- **iPhone/iPad (Safari):** tryck på dela-knappen och välj **Lägg till på hemskärmen**.

När appen har öppnats en gång fungerar Storbild och Turordning även offline.

## Filer

| Fil | Innehåll |
|---|---|
| `index.html` | Själva sidan |
| `app.js` | All spellogik: lägen, poäng, jokrar och nätverk |
| `questions.js` | **Frågebanken** – här lägger du till eller ändrar frågor |
| `flags.js` | Flaggorna, ritade som SVG |
| `net.js` | Laddar PeerJS och QR-koder för läget Egen mobil |
| `style.css` | Utseendet |
| `sw.js`, `manifest.webmanifest`, `icon*` | PWA-delarna, alltså offlinestöd och installation |

## Lägga till egna frågor

Öppna `questions.js`. **Det rätta svaret ska alltid stå först** i `opts`, eftersom appen blandar ordningen själv.

```js
{ q: 'Paketet ska till Peru. Vilken är huvudstaden?', opts: ['Lima', 'Cusco', 'Arequipa', 'Trujillo', 'Quito'], info: 'Lima grundades 1535.' },
```

- *Vem är jag?* behöver `type: 'clues'` och `clues: [ledtråd1, ledtråd2, ledtråd3]`.
- Historiefrågor behöver `year` så att de kan sorteras i tidsordning. Använd negativa tal för år före Kristus.
- Flaggfrågor använder landskoder som finns i `flags.js`.

När du har ändrat filer: öka versionen i `sw.js` (`julquiz-v1` → `julquiz-v2`), så hämtar installerade appar den nya versionen.

## Felsökning för Egen mobil
- Alla enheter behöver internet, men de behöver inte vara på samma wifi.
- Hittar mobilen inte rummet? Kontrollera rumskoden och att värdsidan fortfarande är öppen på tv:n eller datorn.
- Tappar en spelare anslutningen kan hen trycka på *Anslut igen*. Poängen finns kvar hos värden.
- Vissa företags- och gästnät blockerar WebRTC. Byt då till mobildata eller till läget Storbild.

God jul! 🎄
