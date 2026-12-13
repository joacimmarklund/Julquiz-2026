/* Frågebank för Tomtens jorden-runt-resa.
   Regel: i "opts" står ALLTID det rätta svaret först – appen blandar ordningen vid varje spel.
   Typer: (ingen)= vanlig fråga, flag = visa flagga/välj land, flagpick = visa land/välj flagga,
          clues = Vem är jag? med tre ledtrådar, historia har "year" för tidsordning. */
'use strict';

const STOPS = [
  {
    id: 'flaggor', icon: '🚩', sub: 'Flaggor', title: 'Vilket land landar släden i?',
    intro: 'Dimman ligger tät över världen. Tomten ser bara flaggorna som vajar nedanför – hjälp honom lista ut var släden landar!',
    rule: 'Ibland visas en flagga och ni väljer land – ibland är det tvärtom.'
  },
  {
    id: 'huvudstader', icon: '🏛️', sub: 'Huvudstäder', title: 'Paketadresserna',
    intro: 'Nissarna har slarvat med adresslapparna – det står bara land på paketen. Vilken huvudstad ska de till?',
    rule: 'Se upp! Den största staden är inte alltid huvudstaden.'
  },
  {
    id: 'matte', icon: '🧮', sub: 'Matematik', title: 'Tomteverkstadens kris',
    intro: 'Kaos i verkstaden! Pepparkaksdegen tar slut, paketen ska mätas och renarna klockas. Räkna rätt så räddas julen.',
    rule: 'Papper och penna är tillåtna – miniräknare är fusk! 😉'
  },
  {
    id: 'personer', icon: '⭐', sub: 'Kända personer', title: 'Vem är jag?',
    intro: 'Tomten har fått önskelistor från berömda personer – men ingen har skrivit sitt namn. Vem är det?',
    rule: 'Ledtrådarna visas en i taget. Svara tidigt: 300 p på första, 200 p på andra och 100 p på tredje ledtråden.'
  },
  {
    id: 'historia', icon: '📜', sub: 'Historia', title: 'Tidsmaskinen',
    intro: 'Släden har fått en tidsmaskin! Sista etappen går genom historien – från pyramiderna till nutid.',
    rule: 'Frågorna kommer i tidsordning.'
  }
];

const BANK = {
  /* ---------------- 1. FLAGGOR ---------------- */
  flaggor: [
    { type: 'flag', flag: 'td', q: 'Släden landar under den här flaggan. Vilket land?', opts: ['Tchad', 'Rumänien', 'Andorra', 'Moldavien', 'Mali'], info: 'Tchads och Rumäniens flaggor är nästan identiska – Tchads blå är bara en aning mörkare.' },
    { type: 'flag', flag: 'ci', q: 'Släden landar under den här flaggan. Vilket land?', opts: ['Elfenbenskusten', 'Irland', 'Italien', 'Niger', 'Indien'], info: 'Elfenbenskusten har orange närmast flaggstången – Irland har grönt där.' },
    { type: 'flag', flag: 'ml', q: 'Släden landar under den här flaggan. Vilket land?', opts: ['Mali', 'Guinea', 'Senegal', 'Kamerun', 'Ghana'], info: 'Mali: grön–gul–röd. Guinea har samma färger i omvänd ordning.' },
    { type: 'flag', flag: 'bg', q: 'Släden landar under den här flaggan. Vilket land?', opts: ['Bulgarien', 'Ungern', 'Italien', 'Litauen', 'Iran'], info: 'Bulgarien: vit–grön–röd. Ungern har röd–vit–grön.' },
    { type: 'flag', flag: 'ee', q: 'Släden landar under den här flaggan. Vilket land?', opts: ['Estland', 'Lettland', 'Litauen', 'Finland', 'Botswana'], info: 'Estlands blå–svart–vita flagga användes första gången 1884.' },
    { type: 'flag', flag: 'lt', q: 'Släden landar under den här flaggan. Vilket land?', opts: ['Litauen', 'Bolivia', 'Ghana', 'Etiopien', 'Estland'], info: 'Litauen: gul–grön–röd. Bolivia har röd–gul–grön.' },
    { type: 'flag', flag: 'ye', q: 'Släden landar under den här flaggan. Vilket land?', opts: ['Jemen', 'Egypten', 'Syrien', 'Irak', 'Sudan'], info: 'Jemens flagga är helt ren. Egypten, Syrien och Irak har samma färger men med symboler i den vita randen.' },
    { type: 'flag', flag: 'am', q: 'Släden landar under den här flaggan. Vilket land?', opts: ['Armenien', 'Georgien', 'Azerbajdzjan', 'Colombia', 'Rumänien'], info: 'Armeniens trikolor är röd–blå–aprikosorange.' },
    { type: 'flag', flag: 'bd', q: 'Släden landar under den här flaggan. Vilket land?', opts: ['Bangladesh', 'Japan', 'Palau', 'Laos', 'Pakistan'], info: 'Den röda skivan är förskjuten mot stången så att den ser centrerad ut när flaggan vajar.' },
    { type: 'flag', flag: 'pw', q: 'Släden landar under den här flaggan. Vilket land?', opts: ['Palau', 'Bangladesh', 'Japan', 'Kazakstan', 'Nauru'], info: 'Palaus gula skiva föreställer fullmånen över Stilla havet.' },
    { type: 'flag', flag: 'la', q: 'Släden landar under den här flaggan. Vilket land?', opts: ['Laos', 'Thailand', 'Japan', 'Kambodja', 'Myanmar'], info: 'Den vita skivan i Laos flagga symboliserar fullmånen över Mekongfloden.' },
    { type: 'flag', flag: 'bj', q: 'Släden landar under den här flaggan. Vilket land?', opts: ['Benin', 'Madagaskar', 'Guinea-Bissau', 'Togo', 'Kamerun'], info: 'Benin har ett grönt fält vid stången. Madagaskar har ett vitt fält och rött över grönt.' },
    { type: 'flag', flag: 'is', q: 'Släden landar under den här flaggan. Vilket land?', opts: ['Island', 'Norge', 'Färöarna', 'Danmark', 'Finland'], info: 'Island har blå botten och rött kors med vit kant. Färöarna har vit botten och rött kors med blå kant.' },
    { type: 'flag', flag: 'tr', q: 'Släden landar under den här flaggan. Vilket land?', opts: ['Turkiet', 'Tunisien', 'Azerbajdzjan', 'Algeriet', 'Pakistan'], info: 'Tunisiens flagga har också halvmåne och stjärna, men inuti en vit cirkel.' },
    { type: 'flag', flag: 'cu', q: 'Släden landar under den här flaggan. Vilket land?', opts: ['Kuba', 'Puerto Rico', 'Chile', 'Panama', 'Filippinerna'], info: 'Kuba har blå ränder och röd triangel – Puerto Rico har det tvärtom.' },
    { type: 'flagpick', q: 'Vilken flagga tillhör Irland?', opts: ['ie', 'ci', 'it', 'ng', 'fr'], info: 'Irland: grön–vit–orange, med grönt vid stången.' },
    { type: 'flagpick', q: 'Vilken flagga tillhör Ungern?', opts: ['hu', 'bg', 'it', 'lt', 'ci'], info: 'Ungern: röd–vit–grön i liggande ränder.' },
    { type: 'flagpick', q: 'Vilken flagga tillhör Österrike?', opts: ['at', 'lv', 'pe', 'pl', 'dk'], info: 'Österrike: röd–vit–röd i lika breda ränder. Lettlands röda är mörkare och den vita randen smalare.' },
    { type: 'flagpick', q: 'Vilken flagga tillhör Colombia?', opts: ['co', 've', 'am', 'ga', 'bo'], info: 'Colombias gula rand är dubbelt så bred som de andra två.' },
    { type: 'flagpick', q: 'Vilken flagga tillhör Tjeckien?', opts: ['cz', 'cu', 'pr', 'pl', 'ru'], info: 'Tjeckien: vitt över rött med en blå kil från stången.' },
    { type: 'flagpick', q: 'Vilken flagga tillhör Nigeria?', opts: ['ng', 'ie', 'ci', 'sl', 'pe'], info: 'Nigeria: grön–vit–grön i stående ränder.' }
  ],

  /* ---------------- 2. HUVUDSTÄDER ---------------- */
  huvudstader: [
    { q: 'Paketet ska till Australien. Vilken är huvudstaden?', opts: ['Canberra', 'Sydney', 'Melbourne', 'Perth', 'Brisbane'], info: 'Canberra byggdes som en kompromiss mellan rivalerna Sydney och Melbourne.' },
    { q: 'Paketet ska till Kanada. Vilken är huvudstaden?', opts: ['Ottawa', 'Toronto', 'Montréal', 'Vancouver', 'Québec'], info: 'Drottning Viktoria valde Ottawa som huvudstad 1857.' },
    { q: 'Paketet ska till Turkiet. Vilken är huvudstaden?', opts: ['Ankara', 'Istanbul', 'Izmir', 'Antalya', 'Bursa'], info: 'Atatürk gjorde Ankara till huvudstad 1923.' },
    { q: 'Paketet ska till Schweiz. Vilken är huvudstaden?', opts: ['Bern', 'Zürich', 'Genève', 'Basel', 'Lausanne'], info: 'Bern kallas officiellt för "förbundsstad".' },
    { q: 'Paketet ska till Nya Zeeland. Vilken är huvudstaden?', opts: ['Wellington', 'Auckland', 'Christchurch', 'Queenstown', 'Dunedin'], info: 'Wellington är världens sydligaste huvudstad i en självständig stat.' },
    { q: 'Paketet ska till Brasilien. Vilken är huvudstaden?', opts: ['Brasília', 'Rio de Janeiro', 'São Paulo', 'Salvador', 'Belo Horizonte'], info: 'Brasília invigdes 1960. Innan dess var Rio de Janeiro huvudstad.' },
    { q: 'Paketet ska till Marocko. Vilken är huvudstaden?', opts: ['Rabat', 'Casablanca', 'Marrakech', 'Fès', 'Tanger'], info: 'Casablanca är störst, men kungen och regeringen sitter i Rabat.' },
    { q: 'Paketet ska till Vietnam. Vilken är huvudstaden?', opts: ['Hanoi', 'Ho Chi Minh-staden', 'Da Nang', 'Huế', 'Haiphong'], info: 'Huế var kejsarstad under Nguyen-dynastin, men i dag är Hanoi huvudstad.' },
    { q: 'Paketet ska till Nigeria. Vilken är huvudstaden?', opts: ['Abuja', 'Lagos', 'Kano', 'Ibadan', 'Port Harcourt'], info: 'Abuja ersatte Lagos som huvudstad 1991.' },
    { q: 'Paketet ska till Kazakstan. Vilken är huvudstaden?', opts: ['Astana', 'Almaty', 'Sjymkent', 'Karaganda', 'Aktobe'], info: 'Astana hette Nur-Sultan 2019–2022. Almaty var huvudstad fram till 1997.' },
    { q: 'Paketet ska till Myanmar. Vilken är huvudstaden?', opts: ['Naypyidaw', 'Yangon', 'Mandalay', 'Bago', 'Mawlamyine'], info: 'Regeringen flyttade från Yangon till den nybyggda staden Naypyidaw 2005–2006.' },
    { q: 'Vilken stad är Bolivias konstitutionella huvudstad?', opts: ['Sucre', 'La Paz', 'Santa Cruz', 'Cochabamba', 'Potosí'], info: 'Regeringen sitter i La Paz, men enligt grundlagen är Sucre huvudstad.' },
    { q: 'Paketet ska till Tanzania. Vilken är huvudstaden?', opts: ['Dodoma', 'Dar es Salaam', 'Arusha', 'Zanzibar', 'Mwanza'], info: 'Dodoma är huvudstad, men många myndigheter finns kvar i Dar es Salaam.' },
    { q: 'Paketet ska till Elfenbenskusten. Vilken är huvudstaden?', opts: ['Yamoussoukro', 'Abidjan', 'Bouaké', 'Daloa', 'San-Pédro'], info: 'Yamoussoukro var landsfadern Houphouët-Boignys födelseort.' },
    { q: 'Tbilisi är huvudstad i vilket land?', opts: ['Georgien', 'Armenien', 'Azerbajdzjan', 'Moldavien', 'Kirgizistan'], info: 'Tbilisi ligger vid floden Mtkvari (Kura).' },
    { q: 'Vientiane är huvudstad i vilket land?', opts: ['Laos', 'Kambodja', 'Thailand', 'Myanmar', 'Vietnam'], info: 'Vientiane ligger vid Mekongfloden, precis vid gränsen mot Thailand.' },
    { q: 'Vilken av de här huvudstäderna ligger INTE vid Donau?', opts: ['Prag', 'Wien', 'Bratislava', 'Budapest', 'Belgrad'], info: 'Prag ligger vid Moldau (Vltava). De andra fyra ligger alla vid Donau.' },
    { q: 'Vilken är världens nordligaste huvudstad i en självständig stat?', opts: ['Reykjavik', 'Helsingfors', 'Oslo', 'Tallinn', 'Stockholm'], info: 'Reykjavik ligger på drygt 64 grader nord.' },
    { q: 'Paketet ska till Slovenien. Vilken är huvudstaden?', opts: ['Ljubljana', 'Zagreb', 'Bratislava', 'Maribor', 'Koper'], info: 'Ljubljana – inte att förväxla med Slovakiens Bratislava!' },
    { q: 'Paketet ska till Mongoliet. Vilken är huvudstaden?', opts: ['Ulaanbaatar', 'Erdenet', 'Darchan', 'Choibalsan', 'Charchorin'], info: 'Charchorin (Karakorum) var Mongolväldets huvudstad på 1200-talet.' }
  ],

  /* ---------------- 3. MATTE (åk 7–9) ---------------- */
  matte: [
    { q: 'Ett recept på 40 pepparkakor kräver 300 g smör. Hur mycket smör behövs till 100 pepparkakor?', opts: ['750 g', '600 g', '700 g', '800 g', '900 g'], info: '300 g / 40 = 7,5 g per kaka. 7,5 × 100 = 750 g.' },
    { q: 'En julklapp kostar 480 kr efter 20 % rabatt. Vad var ordinarie pris?', opts: ['600 kr', '576 kr', '580 kr', '620 kr', '500 kr'], info: '480 kr är 80 % av priset: 480 / 0,8 = 600 kr.' },
    { q: 'Nissen löser ekvationen 3x + 7 = 34. Vad är x?', opts: ['9', '7', '8', '10', '11'], info: '3x = 27, alltså x = 9.' },
    { q: 'Rudolf flyger 270 km på 45 minuter. Vad är medelhastigheten?', opts: ['360 km/h', '300 km/h', '320 km/h', '400 km/h', '405 km/h'], info: '45 min = 0,75 h. 270 / 0,75 = 360 km/h.' },
    { q: 'Ett kubformat paket har sidan 30 cm. Hur många liter rymmer det?', opts: ['27 liter', '9 liter', '90 liter', '270 liter', '2,7 liter'], info: '30 × 30 × 30 = 27 000 cm³ = 27 dm³ = 27 liter.' },
    { q: 'Tomten ställer en 5 m lång stege mot skorstenen. Stegens fot står 3 m från väggen. Hur högt når stegen?', opts: ['4 m', '2 m', '3 m', '4,5 m', '4,8 m'], info: 'Pythagoras sats: 3² + h² = 5², så h² = 16 och h = 4 m.' },
    { q: 'I en påse ligger 3 röda, 5 gröna och 2 guldfärgade kulor. Hur stor är chansen att dra en guldkula?', opts: ['20 %', '10 %', '15 %', '25 %', '30 %'], info: '2 av 10 kulor är guldfärgade: 2/10 = 20 %.' },
    { q: 'En glöggflaska rymmer 75 cl. Hur många muggar à 15 cl räcker 4 flaskor till?', opts: ['20', '15', '18', '24', '25'], info: '4 × 75 = 300 cl. 300 / 15 = 20 muggar.' },
    { q: 'En rund pepparkaksplåt har diametern 20 cm. Ungefär hur stor är arean?', opts: ['314 cm²', '63 cm²', '126 cm²', '400 cm²', '1 257 cm²'], info: 'Radien är 10 cm: π × 10² ≈ 314 cm².' },
    { q: 'Dag 0 finns 1 nisse i verkstaden. Antalet fördubblas varje dag. Hur många nissar finns det efter 10 dagar?', opts: ['1 024', '20', '100', '512', '2 048'], info: '2¹⁰ = 1 024.' },
    { q: 'Fem julklappar väger 2, 3, 3, 5 och 7 kg. Vad är medianen?', opts: ['3 kg', '2 kg', '4 kg', '5 kg', '4,5 kg'], info: 'Medianen är det mittersta värdet i ordning: 2, 3, 3, 5, 7. (Medelvärdet är 4 kg.)' },
    { q: 'Granförsäljningen ökade från 80 till 100 granar. Hur många procent var ökningen?', opts: ['25 %', '20 %', '80 %', '125 %', '120 %'], info: 'Ökningen är 20 granar. 20 / 80 = 0,25 = 25 %.' },
    { q: 'Tomten är tre gånger så gammal som nissen. Om 10 år är han dubbelt så gammal. Hur gammal är nissen nu?', opts: ['10 år', '5 år', '8 år', '12 år', '15 år'], info: '3n + 10 = 2(n + 10) ger n = 10. Tomten är 30, och om 10 år 40 mot 20.' },
    { q: 'En rät linje går genom punkterna (0, 2) och (4, 10). Vad är linjens lutning k?', opts: ['2', '0,5', '2,5', '4', '8'], info: 'k = (10 − 2) / (4 − 0) = 8 / 4 = 2.' },
    { q: 'Vilket uttryck är lika med (x + 3)²?', opts: ['x² + 6x + 9', 'x² + 9', 'x² + 3x + 9', 'x² + 6x + 3', '2x + 6'], info: 'Kvadreringsregeln: (a + b)² = a² + 2ab + b².' },
    { q: 'På en karta i skala 1:50 000 är avståndet mellan två tomtebodar 6 cm. Hur långt är det i verkligheten?', opts: ['3 km', '300 m', '30 km', '6 km', '50 km'], info: '6 × 50 000 = 300 000 cm = 3 000 m = 3 km.' },
    { q: 'Vad är √144 + √81?', opts: ['21', '15', '25', '17', '225'], info: '12 + 9 = 21.' },
    { q: 'En pepparkakstriangel har vinklarna 47° och 68°. Hur stor är den tredje vinkeln?', opts: ['65°', '55°', '75°', '85°', '115°'], info: 'Vinkelsumman är 180°: 180 − 47 − 68 = 65°.' },
    { q: 'En låda är 40 × 30 × 10 cm. Hur mycket papper behövs för att täcka hela ytan (begränsningsarean)?', opts: ['3 800 cm²', '1 900 cm²', '1 200 cm²', '4 000 cm²', '12 000 cm²'], info: '2 × (40·30 + 40·10 + 30·10) = 2 × 1 900 = 3 800 cm².' }
  ],

  /* ---------------- 4. KÄNDA PERSONER – Vem är jag? ---------------- */
  personer: [
    { type: 'clues', q: 'Vem är jag?', clues: ['Jag föddes i Stockholm 1833 och dog i Sanremo i Italien.', 'Jag hade 355 patent och ägde bland annat Bofors.', 'Jag uppfann dynamiten – och mitt testamente delar ut priser varje december.'], opts: ['Alfred Nobel', 'Anders Celsius', 'Gustaf de Laval', 'Lars Magnus Ericsson', 'Carl von Linné'], info: 'Alfred Nobel. Nobelpriserna delas ut på hans dödsdag, den 10 december.' },
    { type: 'clues', q: 'Vem är jag?', clues: ['Jag föddes i Warszawa men gjorde min karriär i Paris.', 'Jag är den enda som fått Nobelpris i två olika naturvetenskaper.', 'Jag upptäckte grundämnena polonium och radium.'], opts: ['Marie Curie', 'Lise Meitner', 'Rosalind Franklin', 'Ada Lovelace', 'Florence Nightingale'], info: 'Marie Curie – fysik 1903 och kemi 1911.' },
    { type: 'clues', q: 'Vem är jag?', clues: ['Under andra världskriget förde jag dagbok och arbetade med att granska brev åt underrättelsetjänsten.', 'Jag växte upp på gården Näs utanför Vimmerby.', 'Jag skapade en flicka med röda flätor som kunde lyfta en häst.'], opts: ['Astrid Lindgren', 'Selma Lagerlöf', 'Elsa Beskow', 'Tove Jansson', 'Maria Gripe'], info: 'Astrid Lindgren, mamma till Pippi Långstrump.' },
    { type: 'clues', q: 'Vem är jag?', clues: ['Jag var vänsterhänt och skrev mina anteckningar i spegelskrift.', 'Jag ritade flygmaskiner och dissekerade människokroppar för att förstå anatomin.', 'Jag målade Mona Lisa och Nattvarden.'], opts: ['Leonardo da Vinci', 'Michelangelo', 'Rafael', 'Galileo Galilei', 'Sandro Botticelli'], info: 'Leonardo da Vinci (1452–1519).' },
    { type: 'clues', q: 'Vem är jag?', clues: ['Jag föddes 1918 i byn Mvezo och mitt klannamn var Madiba.', 'Jag satt fängslad i 27 år, en stor del av tiden på Robben Island.', 'Jag blev Sydafrikas förste svarte president 1994.'], opts: ['Nelson Mandela', 'Desmond Tutu', 'Steve Biko', 'Kofi Annan', 'Jomo Kenyatta'], info: 'Nelson Mandela fick Nobels fredspris 1993.' },
    { type: 'clues', q: 'Vem är jag?', clues: ['Jag föddes på Söder i Stockholm 1905 och jobbade som ung på varuhuset PUB.', 'Jag blev en av Hollywoods största stjärnor på 1920- och 30-talen.', 'Min mest kända replik är "I want to be alone".'], opts: ['Greta Garbo', 'Ingrid Bergman', 'Zarah Leander', 'Anita Ekberg', 'Signe Hasso'], info: 'Greta Garbo, född Greta Gustafsson.' },
    { type: 'clues', q: 'Vem är jag?', clues: ['Jag arbetade på patentverket i Bern när jag gjorde mina största upptäckter.', 'Jag fick Nobelpriset 1921 för att jag förklarat den fotoelektriska effekten.', 'Min mest kända formel är E = mc².'], opts: ['Albert Einstein', 'Niels Bohr', 'Max Planck', 'Erwin Schrödinger', 'Werner Heisenberg'], info: 'Albert Einstein – relativitetsteorin kom 1905 och 1915.' },
    { type: 'clues', q: 'Vem är jag?', clues: ['Jag föddes 1926 i Småland och sålde tändstickor och fröer redan som barn.', 'Mitt företags namn består av mina initialer plus gården och byn där jag växte upp.', 'Mitt företag säljer platta paket och köttbullar över hela världen.'], opts: ['Ingvar Kamprad', 'Erling Persson', 'Ruben Rausing', 'Stefan Persson', 'Gustaf Dalén'], info: 'IKEA = Ingvar Kamprad, Elmtaryd, Agunnaryd.' },
    { type: 'clues', q: 'Vem är jag?', clues: ['Jag föddes på Korsika 1769.', 'Jag kröntes till kejsare i Notre-Dame 1804.', 'Jag förlorade slaget vid Waterloo 1815.'], opts: ['Napoleon Bonaparte', 'Ludvig XIV', 'Jean Baptiste Bernadotte', 'Karl XII', 'Maximilien de Robespierre'], info: 'Napoleon Bonaparte. Hans marskalk Bernadotte blev svensk kung – Karl XIV Johan.' },
    { type: 'clues', q: 'Vem är jag?', clues: ['Jag var dotter till poeten Lord Byron.', 'Jag samarbetade med Charles Babbage kring hans analytiska maskin.', 'Jag räknas som världens första programmerare.'], opts: ['Ada Lovelace', 'Grace Hopper', 'Mary Shelley', 'Jane Austen', 'Hedy Lamarr'], info: 'Ada Lovelace (1815–1852). Programspråket Ada är uppkallat efter henne.' },
    { type: 'clues', q: 'Vem är jag?', clues: ['Jag föddes 1907 i Coyoacán i Mexico City.', 'Jag gifte mig två gånger med samma man – muralmålaren Diego Rivera.', 'Jag är känd för mina självporträtt med sammanvuxna ögonbryn.'], opts: ['Frida Kahlo', 'Georgia O\'Keeffe', 'Hilma af Klint', 'Tamara de Lempicka', 'Remedios Varo'], info: 'Frida Kahlo – hennes "Blå huset" är i dag museum.' },
    { type: 'clues', q: 'Vem är jag?', clues: ['Jag föddes i Jönköping 1905 och växte upp på Uppsala slott.', 'Jag blev FN:s generalsekreterare 1953.', 'Jag omkom i en flygolycka nära Ndola 1961 och fick Nobels fredspris postumt.'], opts: ['Dag Hammarskjöld', 'Folke Bernadotte', 'Raoul Wallenberg', 'Olof Palme', 'Hans Blix'], info: 'Dag Hammarskjöld, FN:s andre generalsekreterare.' },
    { type: 'clues', q: 'Vem är jag?', clues: ['Jag reste jorden runt i fem år med skeppet HMS Beagle.', 'Finkarna på Galápagosöarna gav mig viktiga ledtrådar.', 'Jag gav ut "Om arternas uppkomst" 1859.'], opts: ['Charles Darwin', 'Alfred Russel Wallace', 'Gregor Mendel', 'Jean-Baptiste Lamarck', 'Carl von Linné'], info: 'Charles Darwin och evolutionsteorin.' },
    { type: 'clues', q: 'Vem är jag?', clues: ['Jag föddes i Salzburg 1756 och turnerade i Europa som underbarn.', 'Jag skrev över 600 verk men dog redan 35 år gammal.', 'Jag komponerade Trollflöjten och Eine kleine Nachtmusik.'], opts: ['Wolfgang Amadeus Mozart', 'Ludwig van Beethoven', 'Joseph Haydn', 'Johann Sebastian Bach', 'Franz Schubert'], info: 'Wolfgang Amadeus Mozart (1756–1791).' },
    { type: 'clues', q: 'Vem är jag?', clues: ['Jag föddes på Mårbacka i Värmland 1858.', 'Jag blev den första kvinnan i Svenska Akademien.', 'Jag skrev om en pojke som flyger över Sverige på en gås.'], opts: ['Selma Lagerlöf', 'Astrid Lindgren', 'Fredrika Bremer', 'Karin Boye', 'Victoria Benedictsson'], info: 'Selma Lagerlöf – också första kvinnan att få Nobelpriset i litteratur (1909).' },
    { type: 'clues', q: 'Vem är jag?', clues: ['Jag var testpilot och flög raketplanet X-15.', 'Med Gemini 8 genomförde jag 1966 den första dockningen i rymden.', 'Jag tog "ett litet steg för en människa" 1969.'], opts: ['Neil Armstrong', 'Buzz Aldrin', 'Michael Collins', 'John Glenn', 'Jurij Gagarin'], info: 'Neil Armstrong, första människan på månen.' },
    { type: 'clues', q: 'Vem är jag?', clues: ['Jag talade många språk och var den första i min dynasti som lärde mig egyptiska.', 'Jag hade relationer med både Julius Caesar och Marcus Antonius.', 'Jag var Egyptens sista farao.'], opts: ['Kleopatra', 'Nefertiti', 'Hatshepsut', 'Boudicca', 'Livia'], info: 'Kleopatra VII dog år 30 f.Kr.' },
    { type: 'clues', q: 'Vem är jag?', clues: ['Jag föddes i Råshult i Småland 1707.', 'Som professor i Uppsala skickade jag mina "lärjungar" ut över hela världen.', 'Jag gav växter och djur namn med två latinska ord, som Homo sapiens.'], opts: ['Carl von Linné', 'Anders Celsius', 'Emanuel Swedenborg', 'Carl Wilhelm Scheele', 'Jöns Jacob Berzelius'], info: 'Carl von Linné, "blomsterkungen".' }
  ],

  /* ---------------- 5. HISTORIA – Tidsmaskinen ---------------- */
  historia: [
    { year: -2560, q: 'Ca 2560 f.Kr: Den stora pyramiden i Giza blev klar. För vilken farao byggdes den?', opts: ['Cheops (Khufu)', 'Tutankhamon', 'Ramses II', 'Djoser', 'Akhenaton'], info: 'Cheopspyramiden var världens högsta byggnad i nästan 4 000 år.' },
    { year: -44, q: '44 f.Kr: Julius Caesar mördades i Rom. Vilket datum?', opts: ['15 mars', '1 januari', '1 april', '21 juni', '25 december'], info: 'Idus martis – "akta dig för mars idus".' },
    { year: 79, q: 'År 79: Vesuvius får ett våldsamt utbrott. Vilken stad begravs under askan?', opts: ['Pompeji', 'Ostia', 'Neapel', 'Syrakusa', 'Ravenna'], info: 'Även grannstaden Herculaneum begravdes.' },
    { year: 793, q: 'År 793: Vikingatiden brukar sägas börja med en plundring. Av vad?', opts: ['Klostret på Lindisfarne', 'Paris', 'Dublin', 'York', 'Hedeby'], info: 'Klostret på ön Lindisfarne i nordöstra England.' },
    { year: 1066, q: '1066: Slaget vid Hastings. Vem vann – och blev Englands kung?', opts: ['Vilhelm Erövraren', 'Harold Godwinson', 'Harald Hårdråde', 'Knut den store', 'Rikard Lejonhjärta'], info: 'Vilhelm av Normandie besegrade Harold Godwinson.' },
    { year: 1215, q: 'Vilken av de här händelserna inträffade FÖRST?', opts: ['Magna Carta undertecknas', 'Kalmarunionen bildas', 'Gutenberg börjar trycka böcker', 'Columbus når Amerika', 'Luther spikar upp sina teser'], info: 'Magna Carta 1215, Kalmarunionen 1397, Gutenberg ca 1450, Columbus 1492, Luther 1517.' },
    { year: 1348, q: '1347–1351: Digerdöden drar över Europa. Ungefär hur stor del av befolkningen dog?', opts: ['30–50 %', '5 %', '10 %', '75 %', '90 %'], info: 'Uppskattningarna varierar, men ungefär en tredjedel till hälften av Europas befolkning dog.' },
    { year: 1397, q: '1397: Kalmarunionen bildas. Vem var den drivande kraften?', opts: ['Drottning Margareta', 'Drottning Kristina', 'Heliga Birgitta', 'Ulrika Eleonora', 'Blanka av Namur'], info: 'Margareta fick sin släkting Erik av Pommern krönt till unionskung.' },
    { year: 1492, q: '1492: Columbus seglar västerut. Vad hette hans flaggskepp?', opts: ['Santa María', 'Pinta', 'Niña', 'Mayflower', 'Victoria'], info: 'Santa María gick på grund på julafton 1492 utanför Hispaniola.' },
    { year: 1520, q: '1520: Stockholms blodbad. Vilken kung låg bakom?', opts: ['Kristian II', 'Kristian IV', 'Gustav Vasa', 'Hans', 'Kristoffer av Bayern'], info: 'I Sverige kallas han Kristian Tyrann.' },
    { year: 1523, q: '6 juni 1523: Gustav Vasa väljs till kung. I vilken stad?', opts: ['Strängnäs', 'Uppsala', 'Stockholm', 'Mora', 'Västerås'], info: 'Därför firas nationaldagen den 6 juni.' },
    { year: 1628, q: 'Regalskeppet Vasa sjönk på sin jungfrufärd i Stockholm. Vilket år?', opts: ['1628', '1611', '1648', '1658', '1676'], info: 'Vasa sjönk den 10 augusti 1628 och bärgades 1961.' },
    { year: 1789, q: 'Franska revolutionen: När stormades Bastiljen?', opts: ['14 juli 1789', '4 juli 1776', '1 maj 1789', '14 juli 1793', '9 november 1799'], info: '14 juli är Frankrikes nationaldag.' },
    { year: 1809, q: '1809: Genom vilken fred förlorade Sverige Finland till Ryssland?', opts: ['Freden i Fredrikshamn', 'Freden i Nystad', 'Freden i Roskilde', 'Westfaliska freden', 'Freden i Kiel'], info: 'Freden i Fredrikshamn slöts i september 1809.' },
    { year: 1912, q: '1912: Titanic sjönk på sin jungfruresa. Vart var hon på väg?', opts: ['New York', 'Boston', 'Halifax', 'Southampton', 'Liverpool'], info: 'Titanic avgick från Southampton mot New York.' },
    { year: 1914, q: '1914: Vilken händelse utlöste första världskriget?', opts: ['Skotten i Sarajevo', 'Tysklands anfall på Polen', 'Ryska revolutionen', 'Lusitanias förlisning', 'Fransk-tyska kriget'], info: 'Ärkehertig Franz Ferdinand mördades i Sarajevo den 28 juni 1914.' },
    { year: 1945, q: 'Vilket år grundades FN?', opts: ['1945', '1919', '1939', '1948', '1957'], info: 'FN-stadgan trädde i kraft den 24 oktober 1945.' },
    { year: 1986, q: '1986: Tjernobylolyckan. Vid vilket svenskt kärnkraftverk upptäcktes strålningen först?', opts: ['Forsmark', 'Ringhals', 'Oskarshamn', 'Barsebäck', 'Ågesta'], info: 'Larmet gick i Forsmark – så upptäckte omvärlden olyckan.' },
    { year: 1989, q: 'Vilket år föll Berlinmuren?', opts: ['1989', '1985', '1987', '1990', '1991'], info: 'Muren öppnades den 9 november 1989.' }
  ]
};
