// WYGENEROWANE z repo sklepzastodola (api/_baza-automatow.json) przez scripts/sync-baza-automatow.js.
// Nie edytuj recznie - zmien baze w sklepzastodola i uruchom skrypt ponownie.
export const BAZA_AUTOMATOW = {
 "_opis": "Baza wiedzy o automatach do doboru przez AI (panel, ocena leada, konfigurator vendingfresh.pl). Dane techniczne 1:1 z kart producentow przetlumaczonych na polski (karty/sielaff, karty/westvend, vendingfresh public/ole/karty; stan kart 10.12.2026). Pole 'dobor' to nasze wnioski handlowe (do czego pasuje / nie pasuje), NIE dane producenta. Bez cen - ceny dokleja api/_baza-automatow.js z cennikow serwera. Kopia: vendingfresh api/_lib/baza-automatow-dane.js (node scripts/sync-baza-automatow.js).",
 "zasady": [
  "Mleko surowe / nalewane z gospodarstwa → mlekomat BRUNIMAT (Sklep za Stodołą). Mleko w butelkach jako jeden z produktów → automat chłodzony z popychaczami/windą (Sielaff Combi-M, Robimat X LM, WV Hybrid).",
  "Jajka, słoiki, szkło, miód, przetwory, delikatne opakowania → wydawanie windą (WV Hybrid, ULTRA Hybrid, OLE 50 LIFT, OLE 140 LIFT, Sielaff Combi-M z windą) albo szafki/skrytki (OLE BIO, WV Lockbox). Zwykła spirala bez windy = ryzyko stłuczenia.",
  "Pieczywo, warzywa, owoce, ziemniaki, duże i nieregularne paczki, skrzynki → szafki/skrytki (OLE BIO 28 szafek, WV Lockbox / ULTRA Lockbox dostawiane do automatu z płatnością). Spirala tylko dla małych, regularnych opakowań.",
  "Sery, nabiał, wędliny, mięso, dania gotowe → chłodzenie 2–4 °C (Sielaff Combi-M 3 °C, ULTRA 2 °C, WV 6 od 2 °C, WV Hybrid od 4 °C). Mięso/wędliny – wymagają stałego chłodzenia: wybieraj model z najniższą temperaturą i fotokomórką.",
  "Mrożonki, lody, mięso mrożone, pierogi mrożone → mroźnicze: OLE FROST (0…−20 °C), WV Ice Hybrid / Ice Hybrid Mini (do −18 °C, winda). Lody świderki → WV Softice.",
  "Kwiaty → WV Flowerbox (8 wysokich skrytek, 4–25 °C, IP44) albo OLE BIO; spirala odpada.",
  "Napoje, przekąski, słodycze w regularnych opakowaniach → spiralny: WV 6/8/10/12, PRO 30/50, ULTRA 6–12, OLE 27/40/50, Sielaff SN48 / SiLine Snack. Wielkość dobieraj do liczby produktów (wyborów).",
  "Ciepłe dania → OLE STREET FOOD (podgrzewanie ~90 s), pizza → OLE PIZZA / WestVend Pizza Machine, frytki → OLE FRY-BOX, zupki/ramen → OLE RAMEN, WV Incup. Kawa → automaty do kawy (Sielaff Siamonie/HG/SiVend, WV Coffee, OLE 400/CAFETÍN/IN ONE). Uwaga na przyłącze wody i moc (do 9–9,3 kW przy pizzy/frytkach).",
  "Miejsce: na zewnątrz BEZ zadaszenia → tylko modele zewnętrzne: Sielaff Outdoor (SiLine Combi-M RO, IP24, do −20 °C) lub WestVend ULTRA OUTDOOR (otoczenie −10…+30 °C wg karty). Pozostałe automaty: wewnątrz, w pawilonie albo pod wiatą/zadaszeniem – zaproponuj pawilon lub wiatę.",
  "Zima i mróz: WestVend pracuje przy otoczeniu −10…+30 °C (WV 8: opcjonalny moduł grzewczy), Sielaff RB do wnętrz +2…+32 °C, Sielaff RO do −20 °C, Public z opcją ogrzewania. OLE (spiralne, LIFT) – otoczenie poniżej 25 °C: tylko wnętrze/pawilon, nie w słońcu. Na polskie zimy pod gołym niebem → Sielaff Outdoor albo automat w ocieplonym pawilonie.",
  "Miejsca publiczne, ryzyko wandalizmu, brak monitoringu → Sielaff SiLine Public (RP) lub Outdoor (RO): poliwęglan 12 mm, rama antywłamaniowa, osłona klapki. W WestVend: alarm, zamek bezpieczeństwa, mocowanie do podłogi.",
  "Budżet: najtaniej OLE (Hiszpania, transport osobno), potem WestVend (Linia Comfort), najdrożej i najtrwalej Sielaff (Niemcy, Linia Premium). Mały ruch / start → mniejszy model (WV 6, OLE 27, ULTRA 6); duży ruch, wiele produktów → WV 12, ULTRA 12, PRO 50, Master + Slave, rozbudowa o Lockbox / Slave.",
  "Wąskie przejście / mało miejsca: najwęższe szafy – WV Smart Fridge 70 cm, PRO 30 72 cm, WV 6 73 cm, ULTRA 6 74 cm, OLE 27 74 cm; Sielaff SN48 przejdzie przez drzwi 800 mm. Zawsze sprawdź wymiary i masę (podłoże, transport).",
  "Płatności: karta/BLIK + telemetria domyślnie (klient wiejski coraz częściej płaci kartą); gotówka (monety z resztą, banknoty) jako dodatek. Alkohol/papierosy → weryfikacja wieku.",
  "Zasilanie: wszystkie automaty chłodnicze 230 V, zwykłe gniazdo (WestVend: wtyczka typu F, ok. 50–150 kWh/mies.). Kawa, pizza, frytki, street food – mocniejsze przyłącze (16 A, do 9,3 kW) i często woda."
 ],
 "modele": [
  {
   "id": "siline_snack_combi",
   "marka": "Sielaff",
   "linia": "Premium",
   "nazwa": "Sielaff SiLine Snack & Combi M (Combi-M)",
   "klucze": [
    "sielaff:combi_m_3rb",
    "vf:siline_snack_combi"
   ],
   "typ": "spiralny + popychacze + taśmy, chłodzony, opcja windy",
   "dane": "990 × 895 × 1830 mm (szer. × gł. × wys.), ok. 340 kg; 230 V/10 A, ok. 400 W; komora chłodzona 815 l (wg producenta prawdopodobnie największa w branży), 3 °C; 9 spiral lub 8 popychaczy na poziom; spirale do 220 mm szer., popychacze do Ø 78 mm (słoiki/butelki Ø 53–78 mm, wys. do 265 mm), taśmy np. na jaja (wys. do 105 mm); ekran dotykowy 7\"; opcje: winda, fotokomórka; 1 090 kWh/rok, klasa C; wersja RB do wnętrz IP20, otoczenie +2…+32 °C",
   "dobor": "Najlepszy uniwersalny automat do sprzedaży z gospodarstwa: jajka (taśmy/winda), sery, nabiał, słoiki, butelki z mlekiem, wędliny. Do wnętrza/pawilonu (RB) lub w wersji RO na zewnątrz. Klient ceniący trwałość i niemiecką jakość."
  },
  {
   "id": "outdoor",
   "marka": "Sielaff",
   "linia": "Premium",
   "nazwa": "Sielaff Outdoor — SiLine Snack & Combi M RO",
   "klucze": [
    "sielaff:combi_m_1ro",
    "vf:outdoor"
   ],
   "typ": "jak Combi-M, wersja zewnętrzna",
   "dane": "1056 × 1000 × 1866 mm, ok. 440 kg; 230 V/10 A, 750 W; IP24, odporny na zimę do −20 °C (wewnątrz powyżej 0 °C), daszek i ochrona przed wodą, osłona szyby z poliwęglanu 12 mm, szyba klejona z filtrem UV, rama antywłamaniowa, zamek KESO, wyłącznik różnicowoprądowy, tylna ściana na reklamę; opcje: winda, szyba hartowana 8 mm",
   "dobor": "Automat pod gołym niebem przy drodze/bramie, całoroczny, bez pawilonu. Jajka, nabiał, sery, przetwory. Najpewniejszy wybór na polską zimę i miejsca bez nadzoru."
  },
  {
   "id": "siline_public",
   "marka": "Sielaff",
   "linia": "Premium",
   "nazwa": "Sielaff SiLine Snack & Combi Public (M RP)",
   "klucze": [
    "sielaffgama:public",
    "vf:siline_public"
   ],
   "typ": "jak Combi-M, wersja antywandalowa",
   "dane": "999 × 907 × 1839 mm (z ramą EBS 1053 × 907 × 1850), ok. 380–390 kg; 230 V/10 A, 400 W; poliwęglan 12 mm, osłona klapki, zasuwa wrzutnika, szyba VSG; opcje: szyba 8 mm, rama EBS + zamek KESO, ogrzewanie przeciwmrozowe, metalowa klawiatura",
   "dobor": "Miejsca publiczne z ryzykiem wandalizmu: dworzec, osiedle, parking, szkoła. Pod zadaszeniem; z ogrzewaniem także zimą."
  },
  {
   "id": "sn48",
   "marka": "Sielaff",
   "linia": "Premium",
   "nazwa": "Sielaff SN48",
   "klucze": [
    "sielaffgama:sn48",
    "vf:sn48"
   ],
   "typ": "spiralny, chłodzony, opcja 2 stref temperatur",
   "dane": "880 × 840 × 1830 mm, ok. 265 kg; 230 V/10 A, 400 W; do 8 wyborów na poziom, 5 lub 6 poziomów; przejdzie przez drzwi 800 mm; opcje: wersja LM (żywność), 2T (dwie strefy temperatur z przestawianą granicą), kurtyna świetlna, potrójne spirale, wzmocnione półki",
   "dobor": "Mniejszy Sielaff do wnętrz, gdy jest mało miejsca lub wąskie drzwi. Wersja 2T: napoje + nabiał w jednym. Bez windy – nie do jajek."
  },
  {
   "id": "siline_gf",
   "marka": "Sielaff",
   "linia": "Premium",
   "nazwa": "Sielaff SiLine GF M",
   "klucze": [
    "sielaffgama:siline_gf",
    "vf:siline_gf"
   ],
   "typ": "napoje (butelki szklane, PET, puszki)",
   "dane": "990 × 895 × 1830 mm, ok. 330 kg; 230 V/10 A, 400–750 W; butelki/puszki 0,2–0,6 l, 200–910 g, Ø 53–72 mm, wys. do 270 mm; do 8 poziomów, 7–8 wyborów na poziom",
   "dobor": "Sprzedaż napojów w butelkach: soki tłoczone, mleko w butelkach, piwo kraftowe (z weryfikacją wieku). Nie do jajek ani paczek."
  },
  {
   "id": "robimat_x",
   "marka": "Sielaff",
   "linia": "Premium",
   "nazwa": "Sielaff Robimat XM",
   "klucze": [
    "sielaffgama:robimat",
    "vf:robimat_x"
   ],
   "typ": "ramię robota (delikatne wydawanie butelek)",
   "dane": "990 × 880 × 1830 mm, ok. 330 kg; 230 V/10 A, 500–750 W; butelki szklane/PET/puszki 0,2–0,6 l, 200–910 g, Ø 53–72 mm, wys. do 270 mm; do 8 poziomów, 7–8 wyborów; wersja LM (żywność): jogurty, butelki z mlekiem, smoothie",
   "dobor": "Szklane butelki z mlekiem, jogurty, kefiry, soki – gdy ważne jest delikatne wydanie szkła."
  },
  {
   "id": "seria_fk",
   "marka": "Sielaff",
   "linia": "Premium",
   "nazwa": "Sielaff seria FK (FK 230)",
   "klucze": [
    "sielaffgama:fk",
    "vf:seria_fk"
   ],
   "typ": "automat na napoje (kanały)",
   "dane": "1120 × 670 × 1830 mm, 318 kg; 230 V/10 A, 470 W; butelki szklane, PET, puszki 0,2–1,0 l; 8–10 wyborów, 1 lub 2 rzędy",
   "dobor": "Tylko napoje w dużej ilości, mało rodzajów (woda, soki, napoje 1 l). Nie do żywności."
  },
  {
   "id": "sione",
   "marka": "Sielaff",
   "linia": "Premium",
   "nazwa": "Sielaff SiLine SiOne M",
   "klucze": [
    "sielaffgama:sione"
   ],
   "typ": "automat do zwrotu opakowań (butelkomat)",
   "dane": "990 × 895 × 1830 mm, ok. 200 kg; zwrot PET, puszek, kubków z EAN, opcja szkła (SiDrop); do 30 opakowań/min; ok. 700 butelek 0,5 l PET lub 850 puszek",
   "dobor": "System kaucyjny – nie do sprzedaży produktów. Do wnętrz (sklep, stołówka)."
  },
  {
   "id": "siloop_co2",
   "marka": "Sielaff",
   "linia": "Premium",
   "nazwa": "Sielaff SiLine SiLoop CO2",
   "klucze": [],
   "typ": "wymiana/sprzedaż butli CO2",
   "dane": "990 × 790 × 1835 mm, ok. 310 kg; maks. 150 W; do 140 butli, do 10 rodzajów; tylko płatność bezgotówkowa",
   "dobor": "Niszowy – nie do produktów rolnych."
  },
  {
   "id": "siamonie",
   "marka": "Sielaff",
   "linia": "Premium",
   "nazwa": "Sielaff Siamonie (Smart OCS / Classic Touch)",
   "klucze": [
    "kawa:siamonie"
   ],
   "typ": "kawa z ziaren na blat",
   "dane": "Smart: 380 × 540 × 545 mm, ok. 46 kg, 2,2 kW, do 100 filiżanek/h; Classic Touch: 450 × 570 × 710 mm, ok. 68 kg, 2,9 kW, do 250 filiżanek/h, ekran 7\"; 16 A; moduł mleka, szafka, moduł płatności opcjonalnie",
   "dobor": "Kawa w agroturystyce, sklepie przy gospodarstwie, biurze. Wymaga wody (lub zbiornika) i gniazda 16 A."
  },
  {
   "id": "siline_hg",
   "marka": "Sielaff",
   "linia": "Premium",
   "nazwa": "Sielaff SiLine HG (TS7 / TS27) i HG Floor CVS",
   "klucze": [
    "kawa:siline_hg"
   ],
   "typ": "wolnostojący automat do kawy na kubki",
   "dane": "700 × 755 × 1830 mm, ok. 210 kg (HG Floor 190–240 kg); do 180 kubków/h; 2,3–3 kW, 10–16 A; przyłącze wody; TS7: 20 przycisków + ekran 7\", TS27: ekran 27\" Full HD z alergenami",
   "dobor": "Duży ruch (zakład, stacja, szkoła). Na gospodarstwo zwykle za duży."
  },
  {
   "id": "sivend_hg",
   "marka": "Sielaff",
   "linia": "Premium",
   "nazwa": "Sielaff SiVend HG 15 TT Espresso",
   "klucze": [
    "kawa:sivend_hg"
   ],
   "typ": "kawa espresso na blat/szafkę",
   "dane": "512 × 520 × 934 mm (szafka 760 mm), ok. 90 kg; 2,9 kW, 16 A; przyłącze wody 3/4\"; 15 przycisków; opcja podajnika kubków (do 170)",
   "dobor": "Kawa samoobsługowa w małym punkcie z wodą."
  },
  {
   "id": "wv_8",
   "marka": "WestVend",
   "linia": "Comfort",
   "nazwa": "WestVend WV 8",
   "klucze": [
    "westvend:wv8",
    "vf:wv_8"
   ],
   "typ": "spiralny, chłodzony",
   "dane": "88,5 × 79 × 194 cm, 240 kg; +4…+25 °C, otoczenie −10…+30 °C (opcja modułu grzewczego); 6 poziomów × 8 wyborów, maks. 48 spiral; ekran dotykowy 5\"; stal nierdzewna, podwójna szyba z folią; 230 V, ok. 50–150 kWh/mies.",
   "dobor": "Przekąski, napoje, sery/wędliny w twardych opakowaniach. Bez windy – nie do jajek i szkła. Wnętrze lub zadaszenie."
  },
  {
   "id": "wv6",
   "marka": "WestVend",
   "linia": "Comfort",
   "nazwa": "WestVend WV 6",
   "klucze": [
    "westvend:wv6"
   ],
   "typ": "spiralny, chłodzony",
   "dane": "73,1 × 79 × 194 cm, 215 kg; +2…+25 °C, otoczenie −10…+30 °C; 6 × 6 wyborów, maks. 36 spiral; ekran 5\"",
   "dobor": "Mały punkt, mało miejsca, start. Chłodzi od 2 °C – dobre na nabiał w opakowaniach."
  },
  {
   "id": "wv10",
   "marka": "WestVend",
   "linia": "Comfort",
   "nazwa": "WestVend WV 10",
   "klucze": [
    "westvend:wv10"
   ],
   "typ": "spiralny, chłodzony",
   "dane": "103,6 × 79 × 194 cm, 265 kg; +4…+25 °C; 6 × 10 wyborów, maks. 60 spiral; ekran 5\"",
   "dobor": "Więcej produktów niż WV 8, bez windy."
  },
  {
   "id": "wv12",
   "marka": "WestVend",
   "linia": "Comfort",
   "nazwa": "WestVend WV 12",
   "klucze": [
    "westvend:wv12"
   ],
   "typ": "spiralny, chłodzony",
   "dane": "119 × 79 × 195 cm, 280 kg; +4…+25 °C; 6 × 12 wyborów, maks. 72 spiral; ekran 5\"",
   "dobor": "Duży wybór drobnych produktów, duży ruch."
  },
  {
   "id": "pro30",
   "marka": "WestVend",
   "linia": "Comfort",
   "nazwa": "WestVend PRO 30",
   "klucze": [
    "westvend:pro30"
   ],
   "typ": "spiralny, opcja windy",
   "dane": "72 × 84,5 × 183,5 cm, 190 kg; +8…+18 °C (nie do nabiału), otoczenie −10…+30 °C; 6 poziomów, maks. 36 spiral, do 328 produktów; ekran dotykowy 10\"; opcje: fotokomórka, winda, klapka antykradzieżowa",
   "dobor": "Przekąski i napoje (nie wymagające 4 °C). Wąski. Nie do serów, mięsa, nabiału (min. +8 °C)."
  },
  {
   "id": "pro50",
   "marka": "WestVend",
   "linia": "Comfort",
   "nazwa": "WestVend PRO 50",
   "klucze": [
    "westvend:pro50"
   ],
   "typ": "spiralny, opcja windy",
   "dane": "94,5 × 84,5 × 183,5 cm, 240 kg; +8…+18 °C, otoczenie −10…+30 °C; 6 poziomów, maks. 54 spiral, do 501 produktów; ekran 10\"; opcje: fotokomórka, winda",
   "dobor": "Dużo przekąsek i napojów. Nie do produktów wymagających 2–4 °C."
  },
  {
   "id": "ultra6",
   "marka": "WestVend",
   "linia": "Comfort",
   "nazwa": "WestVend ULTRA 6",
   "klucze": [
    "westvend:ultra6"
   ],
   "typ": "spiralny, chłodzony",
   "dane": "74 × 86,5 × 192 cm, 245 kg; +2…+20 °C, otoczenie −10…+30 °C; 6 × 6, maks. 36 spiral; wyświetlacz 5\"",
   "dobor": "Jak WV 6, mocniejsze chłodzenie od 2 °C – nabiał, wędliny w opakowaniach."
  },
  {
   "id": "ultra8",
   "marka": "WestVend",
   "linia": "Comfort",
   "nazwa": "WestVend ULTRA 8",
   "klucze": [
    "westvend:ultra8"
   ],
   "typ": "spiralny, chłodzony",
   "dane": "96,5 × 86,5 × 192 cm, 275 kg; +2…+20 °C; 6 × 8, maks. 48 spiral",
   "dobor": "Nabiał, sery, wędliny w opakowaniach (2 °C), średni wybór."
  },
  {
   "id": "ultra10",
   "marka": "WestVend",
   "linia": "Comfort",
   "nazwa": "WestVend ULTRA 10",
   "klucze": [
    "westvend:ultra10"
   ],
   "typ": "spiralny, chłodzony",
   "dane": "113 × 86,5 × 192 cm, 300 kg; +2…+20 °C; 6 × 10, maks. 60 spiral",
   "dobor": "Większy wybór chłodzonych produktów."
  },
  {
   "id": "ultra12",
   "marka": "WestVend",
   "linia": "Comfort",
   "nazwa": "WestVend ULTRA 12",
   "klucze": [
    "westvend:ultra12"
   ],
   "typ": "spiralny, chłodzony",
   "dane": "134 × 86,5 × 192 cm, 320 kg; +2…+20 °C; 6 × 12, maks. 72 spiral",
   "dobor": "Największy spiralny WestVend z chłodzeniem od 2 °C."
  },
  {
   "id": "ultra_outdoor",
   "marka": "WestVend",
   "linia": "Comfort",
   "nazwa": "WestVend ULTRA OUTDOOR",
   "klucze": [
    "westvend:ultra_outdoor"
   ],
   "typ": "spiralny, chłodzony, wersja zewnętrzna",
   "dane": "119 × 86,5 × 192 cm, 360 kg; chłodzenie do 2 °C (+2…+20 °C), otoczenie −10…+30 °C; 6 poziomów, maks. 60 spiral, fotokomórka; podwójna szyba hartowana",
   "dobor": "Tańsza od Sielaff Outdoor opcja na zewnątrz. Spirala – bez jajek/szkła. Przy mrozach poniżej −10 °C potrzebna osłona/pawilon."
  },
  {
   "id": "wv_hybrid",
   "marka": "WestVend",
   "linia": "Comfort",
   "nazwa": "WestVend WV Hybrid",
   "klucze": [
    "westvend:wvhybrid",
    "vf:wv_hybrid"
   ],
   "typ": "spirale/taśmy + winda",
   "dane": "122,2 × 88 × 194 cm, 340 kg; +4…+25 °C, otoczenie −10…+30 °C; 6 poziomów, maks. 60 spiral/taśm, fotokomórka, inteligentna winda; ekran 5\" (opcja 22\"); rozbudowa o 2 moduły Lockbox lub Mini-Market (Slave)",
   "dobor": "Główny wybór dla gospodarstwa w Linii Comfort: jajka, słoiki, miód, sery, nabiał, przetwory. Wnętrze/pawilon/zadaszenie. Rozbudowa o Lockbox na chleb i warzywa."
  },
  {
   "id": "wv_hybrid_touch",
   "marka": "WestVend",
   "linia": "Comfort",
   "nazwa": "WestVend WV Hybrid Touch",
   "klucze": [
    "westvend:wv_hybrid_touch"
   ],
   "typ": "spirale/taśmy + winda, duży ekran",
   "dane": "145,3 × 90,5 × 194 cm, 370 kg; +4…+25 °C; maks. 60 spiral/taśm, fotokomórka, winda; ekran dotykowy 21,5\"",
   "dobor": "Jak WV Hybrid + duży ekran ze zdjęciami produktów i reklamą gospodarstwa."
  },
  {
   "id": "wv_hybrid_slave",
   "marka": "WestVend",
   "linia": "Comfort",
   "nazwa": "WestVend WV Hybrid Slave",
   "klucze": [
    "westvend:wv_hybrid_slave"
   ],
   "typ": "moduł dostawiany (bez płatności)",
   "dane": "108 × 88 × 194 cm, 340 kg; jak WV Hybrid, zasilany i obsługiwany z automatu głównego",
   "dobor": "Rozbudowa istniejącego WV Hybrid, gdy brakuje miejsca na produkty."
  },
  {
   "id": "wv_master_slave",
   "marka": "WestVend",
   "linia": "Comfort",
   "nazwa": "WestVend WV Master + Slave",
   "klucze": [
    "westvend:wv_master_slave"
   ],
   "typ": "zestaw 2 automatów",
   "dane": "230 × 88 × 194 cm, 640 kg; chłodzenie do 3 °C (+4…+25 °C); 2 × (6 × 10 wyborów, 60 spiral/taśm), fotokomórka",
   "dobor": "Mini-sklep 24/7: bardzo szeroki asortyment, duży ruch."
  },
  {
   "id": "ultra_hybrid",
   "marka": "WestVend",
   "linia": "Comfort",
   "nazwa": "WestVend ULTRA Hybrid",
   "klucze": [
    "westvend:ultra_hybrid"
   ],
   "typ": "taśmy/spirale + winda, zamek elektroniczny",
   "dane": "113 × 86,5 × 192 cm, 315 kg; chłodzenie (opcja) do 2 °C, +2…+20 °C; 6 poziomów, maks. 60 spiral; fotokomórka, winda; do 3 modułów Lockbox / Mini-Market",
   "dobor": "Jak WV Hybrid, ale chłodzi do 2 °C – lepszy na mięso/wędliny/sery i delikatne produkty."
  },
  {
   "id": "ultra_hybrid_slave",
   "marka": "WestVend",
   "linia": "Comfort",
   "nazwa": "WestVend ULTRA Hybrid Slave",
   "klucze": [
    "westvend:ultra_hybrid_slave"
   ],
   "typ": "moduł dostawiany do ULTRA Hybrid",
   "dane": "113 × 86,5 × 192 cm, 315 kg",
   "dobor": "Rozbudowa ULTRA Hybrid."
  },
  {
   "id": "wv_smart_fridge",
   "marka": "WestVend",
   "linia": "Comfort",
   "nazwa": "WestVend WV Smart Fridge",
   "klucze": [
    "westvend:wv_smart_fridge"
   ],
   "typ": "lodówka z kamerami (klient otwiera drzwi i bierze)",
   "dane": "70 × 73,5 × 195 cm, 120 kg; 0…+10 °C, otoczenie +1…+30 °C (tylko wnętrze); 5 półek, kamery rozliczają pobrane produkty; ekran 10\"",
   "dobor": "Dowolne kształty opakowań (słoiki, mleko, sery, ciasta) w miejscu nadzorowanym/wewnątrz. Nie na zewnątrz i nie przy mrozie."
  },
  {
   "id": "wv_lockbox",
   "marka": "WestVend",
   "linia": "Comfort",
   "nazwa": "WestVend WV Lockbox (moduł skrytek)",
   "klucze": [
    "westvend:wv_lockbox"
   ],
   "typ": "skrytki dostawiane do WV Hybrid",
   "dane": "108 × 32 × 193,5 cm, 75–87 kg; moduły 19/27/36/40/64/80 skrytek; LED; zasilanie z automatu głównego; 1 moduł na jeden WV Hybrid",
   "dobor": "Chleb, warzywa, paczki – jako rozszerzenie WV Hybrid. Bez chłodzenia."
  },
  {
   "id": "wv_lockboxzentrale",
   "marka": "WestVend",
   "linia": "Comfort",
   "nazwa": "WestVend WV Lockbox — centrala",
   "klucze": [
    "westvend:wv_lockboxzentrale"
   ],
   "typ": "centrala płatności dla skrytek",
   "dane": "40 × 32 × 194 cm, 80 kg; ekran 21,5\"; płatności; ok. 20–50 kWh/mies.",
   "dobor": "Samodzielny zestaw skrytek (centrala + moduły Lockbox) bez automatu spiralnego – np. paczki warzyw, chleb, odbiór zamówień."
  },
  {
   "id": "ultra_lockbox",
   "marka": "WestVend",
   "linia": "Comfort",
   "nazwa": "WestVend ULTRA Lockbox",
   "klucze": [
    "westvend:ultra_lockbox"
   ],
   "typ": "moduły skrytek",
   "dane": "Moduł 18: 113 × 48 × 192 cm, skrytki do 35 × 39 × 40 cm, 65 kg; moduł 32: skrytka 25 × 20 × 20 cm; moduł 50: 17 × 17 × 25 cm; moduł 90: 9 × 17 × 25 cm; do 4 modułów na centralę; zasilanie z automatu Master",
   "dobor": "Duże skrytki (moduł 18) na chleb, skrzynki warzyw, paczki – do ULTRA Hybrid."
  },
  {
   "id": "wv_flowerbox",
   "marka": "WestVend",
   "linia": "Comfort",
   "nazwa": "WestVend WV Flowerbox",
   "klucze": [
    "westvend:wv_flowerbox"
   ],
   "typ": "skrytki na kwiaty",
   "dane": "143 × 69 × 209 cm, 180 kg; 8 skrytek ok. 36 cm szer. × 47 cm wys.; 4–25 °C; IP44, LED, Wi-Fi, zdalne otwieranie; wymaga zadaszenia, opcjonalnie wersja zewnętrzna; ekran 10,5\"",
   "dobor": "Kwiatomat: bukiety, kwiaty cięte, rośliny w doniczkach."
  },
  {
   "id": "wv_ice_hybrid",
   "marka": "WestVend",
   "linia": "Comfort",
   "nazwa": "WestVend WV Ice Hybrid",
   "klucze": [
    "westvend:wv_ice_hybrid"
   ],
   "typ": "mroźniczy z windą",
   "dane": "137,5 × 87,5 × 196 cm, 450 kg; −18…+10 °C, otoczenie −10…+30 °C; 5 poziomów, maks. 45 spiral/taśm, fotokomórka, winda; ekran 21,5\"; ok. 100–250 kWh/mies.",
   "dobor": "Mrożonki: lody, pierogi, mięso mrożone, dania mrożone."
  },
  {
   "id": "wv_ice_hybrid_mini",
   "marka": "WestVend",
   "linia": "Comfort",
   "nazwa": "WestVend WV Ice Hybrid Mini",
   "klucze": [
    "westvend:wv_ice_hybrid_mini"
   ],
   "typ": "mroźniczy z windą, mniejszy",
   "dane": "85 × 93 × 196 cm, 340 kg; −25…+10 °C; 5 poziomów, maks. 30 spiral / 25 taśm, winda; ekran 10\"",
   "dobor": "Mniejszy zakres mrożonek, mniej miejsca."
  },
  {
   "id": "wv_softice",
   "marka": "WestVend",
   "linia": "Comfort",
   "nazwa": "WestVend WV Softice",
   "klucze": [
    "westvend:wv_softice"
   ],
   "typ": "lody świderki",
   "dane": "85 × 100 × 182 cm, 300 kg; −15…+2 °C; ok. 100 wafelków, masa ok. 10,9 l, do 16 smaków, ok. 30 s/porcję; ekran 21,5\"",
   "dobor": "Lody z własnego mleka – atrakcja w agroturystyce/punkcie."
  },
  {
   "id": "wv_incup",
   "marka": "WestVend",
   "linia": "Comfort",
   "nazwa": "WestVend WV Incup",
   "klucze": [
    "westvend:wv_incup"
   ],
   "typ": "przekąski + gorąca woda do zupek",
   "dane": "140 × 79 × 194 cm, 280 kg; +2…+25 °C; ok. 300 produktów, do 60 wyborów; gorąca woda (wymaga przyłącza wody); ekran 21,5\"",
   "dobor": "Zupki/dania w kubku + przekąski (zakład, akademik)."
  },
  {
   "id": "pizza_machine",
   "marka": "WestVend",
   "linia": "Comfort",
   "nazwa": "WestVend Pizza Machine",
   "klucze": [
    "westvend:pizza_machine"
   ],
   "typ": "pizza z pieca",
   "dane": "195 × 110 × 200 cm, 600 kg; chłodzenie 3 °C, piec 220–350 °C; 80 pudełek, pizza 22,9–25,4 cm; ekran 32\"; ok. 180–450 kWh/mies.",
   "dobor": "Gastronomia 24/7 – nie typowy produkt rolny."
  },
  {
   "id": "coffee_easy_start",
   "marka": "WestVend",
   "linia": "Comfort",
   "nazwa": "WestVend Coffee Easy Start (odnowiony)",
   "klucze": [
    "westvend:coffee_easy_start"
   ],
   "typ": "kawa/herbata/zupy na kubki",
   "dane": "70 × 77 × 183 cm, 154 kg; 1200 kubków (Ø 75–90 mm)",
   "dobor": "Tani start z kawą (egzemplarz odnowiony przez producenta)."
  },
  {
   "id": "wv_coffee_tabletop",
   "marka": "WestVend",
   "linia": "Comfort",
   "nazwa": "WestVend WV Coffee Tabletop",
   "klucze": [
    "westvend:wv_coffee_tabletop"
   ],
   "typ": "kawa na blat",
   "dane": "42 × 58,2 × 69,8 cm, 51 kg; ok. 200 filiżanek/dzień, 10+ napojów, gorące i zimne; ekran 15,6\"",
   "dobor": "Kawa w agroturystyce/sklepiku."
  },
  {
   "id": "wv_coffee",
   "marka": "WestVend",
   "linia": "Comfort",
   "nazwa": "WestVend WV Coffee",
   "klucze": [
    "westvend:wv_coffee"
   ],
   "typ": "kawa wolnostojąca",
   "dane": "62 × 73 × 183 cm, 180 kg; ok. 120 kubków, 10+ napojów, automat. kubki i pokrywki; ekran 21,5\"",
   "dobor": "Kawa na wynos w punkcie z ruchem."
  },
  {
   "id": "wv_coffee_pro",
   "marka": "WestVend",
   "linia": "Comfort",
   "nazwa": "WestVend WV Coffee Pro",
   "klucze": [
    "westvend:wv_coffee_pro"
   ],
   "typ": "kawa gorąca i mrożona",
   "dane": "108 × 79,5 × 194 cm, 261 kg; 180 kubków, 1,5 kg ziaren, 6 × 4 l proszku; +2…+92 °C; ekran 21,5\"",
   "dobor": "Duży ruch, napoje zimne i gorące."
  },
  {
   "id": "wv_proteinshake",
   "marka": "WestVend",
   "linia": "Comfort",
   "nazwa": "WestVend WV Proteinshake",
   "klucze": [
    "westvend:wv_proteinshake"
   ],
   "typ": "shake'i proteinowe",
   "dane": "62 × 71 × 183 cm, 173 kg; ok. 200 kubków; +1…+5 °C; ok. 50 s/napój; ekran 32\"",
   "dobor": "Siłownie – nie dla gospodarstw."
  },
  {
   "id": "wv_boxer",
   "marka": "WestVend",
   "linia": "Comfort",
   "nazwa": "WestVend WV Boxer",
   "klucze": [
    "westvend:wv_boxer"
   ],
   "typ": "automat rozrywkowy (boxer)",
   "dane": "72 × 120 × 219 cm, ok. 120 kg; 230 V",
   "dobor": "Rozrywka – nie do sprzedaży produktów."
  },
  {
   "id": "ole_bio",
   "marka": "OLE",
   "linia": "OLE",
   "nazwa": "OLE BIO",
   "klucze": [
    "ole:ole_bio",
    "vf:ole_bio"
   ],
   "typ": "28 szafek + moduł sterujący",
   "dane": "moduł sterujący 540 × 780 × 1920 mm, moduł z szafkami 1185 × 700 × 2160 mm, 360 kg; 28 szafek, do 60 wyborów; +4…+25 °C (R290/R452a); ekran 32\"; 120 W; monety i banknoty, terminal kartowy opcjonalnie",
   "dobor": "Najtańszy szafkomat: jajka, pieczywo, warzywa, owoce, kwiaty, paczki z gospodarstwa, nieregularne opakowania. Wnętrze/pawilon."
  },
  {
   "id": "ole_50_lift",
   "marka": "OLE",
   "linia": "OLE",
   "nazwa": "OLE 50 LIFT",
   "klucze": [
    "ole:ole_50_lift",
    "vf:ole_50_lift"
   ],
   "typ": "spiralny z windą",
   "dane": "1130 × 875 × 1940 mm, 300 kg; 50 wyborów na 6 półkach; strefa chłodzona +3/+4 °C, separator 3–15 °C; otoczenie poniżej 25 °C; winda + fotokomórka; monety, banknoty; karta i telemetria opcjonalnie",
   "dobor": "Najtańszy automat z windą: jajka, słoiki, szkło, sery. Tylko wnętrze/pawilon (otoczenie < 25 °C)."
  },
  {
   "id": "ole_140_lift",
   "marka": "OLE",
   "linia": "OLE",
   "nazwa": "OLE 140 LIFT",
   "klucze": [
    "ole:ole_140_lift",
    "vf:ole_140_lift"
   ],
   "typ": "duży z windą",
   "dane": "1370 × 875 × 1920 mm, 320 kg; 360–960 sztuk; +2/+3…+25 °C; winda; ekran 21,5\"",
   "dobor": "Większe i delikatne produkty z gospodarstwa w dużej ilości, wnętrze."
  },
  {
   "id": "ole_frost",
   "marka": "OLE",
   "linia": "OLE",
   "nazwa": "OLE FROST",
   "klucze": [
    "ole:ole_frost",
    "vf:ole_frost"
   ],
   "typ": "mroźniczy",
   "dane": "1180 × 855 × 1940 mm, 480 kg; 0…−20 °C; do 54 wyborów, 300–360 szt.; ekran 10\", fotokomórka, alarm",
   "dobor": "Lody, mrożonki, mięso i dania mrożone – najtańszy mroźniczy."
  },
  {
   "id": "ole_27",
   "marka": "OLE",
   "linia": "OLE",
   "nazwa": "OLE 27",
   "klucze": [
    "ole:ole_27",
    "vf:ole_27"
   ],
   "typ": "spiralny",
   "dane": "743 × 863 × 1940 mm, 255 kg; 30 wyborów na 6 półkach; +3 °C, separator 3–15 °C; otoczenie < 25 °C",
   "dobor": "Najtańszy mały spiralny: przekąski, napoje, nabiał w opakowaniach. Wnętrze."
  },
  {
   "id": "ole_40",
   "marka": "OLE",
   "linia": "OLE",
   "nazwa": "OLE 40",
   "klucze": [
    "ole:ole_40",
    "vf:ole_40"
   ],
   "typ": "spiralny",
   "dane": "1034 × 830 × 1940 mm, 360 kg; 40 wyborów; +3/+4 °C; otoczenie < 25 °C",
   "dobor": "Przekąski, napoje, woda – średni wybór, wnętrze."
  },
  {
   "id": "ole_50",
   "marka": "OLE",
   "linia": "OLE",
   "nazwa": "OLE 50",
   "klucze": [
    "ole:ole_50",
    "vf:ole_50"
   ],
   "typ": "spiralny",
   "dane": "1130 × 875 × 1940 mm, 300 kg; 50 wyborów; +3/+4 °C; wzmocniony wrzutnik, podwójna szyba, zamek centralny; otoczenie < 25 °C",
   "dobor": "Większy ruch, więcej produktów; bez windy – nie do jajek."
  },
  {
   "id": "ole_street_food",
   "marka": "OLE",
   "linia": "OLE",
   "nazwa": "OLE STREET FOOD",
   "klucze": [
    "ole:ole_street_food",
    "vf:ole_street_food"
   ],
   "typ": "gorące dania",
   "dane": "1790 × 950 × 1940 mm, 380 kg; podgrzewanie 0…+80 °C w ok. 90 s; 60–100 porcji, do 70 wyborów; ekran 21,5\", 4G/Wi-Fi; maks. 3 kW, gniazdo 16 A",
   "dobor": "Własne dania gotowe (pierogi, gołąbki, zupy w pojemnikach) na ciepło."
  },
  {
   "id": "ole_pizza",
   "marka": "OLE",
   "linia": "OLE",
   "nazwa": "OLE PIZZA",
   "klucze": [
    "ole:ole_pizza",
    "vf:ole_pizza"
   ],
   "typ": "pizza",
   "dane": "1790 × 974 × 2300 mm, 650 kg; 69 pizz, 6–12 rodzajów, Ø 23–30 cm; +3…−18 °C; maks. 9 kW",
   "dobor": "Gastronomia 24/7, mocne przyłącze."
  },
  {
   "id": "ole_fry_box",
   "marka": "OLE",
   "linia": "OLE",
   "nazwa": "OLE FRY-BOX",
   "klucze": [
    "ole:ole_fry_box",
    "vf:ole_fry_box"
   ],
   "typ": "frytownica",
   "dane": "1790 × 1040 × 2400 mm, 750 kg; olej 170–180 °C, 2 zbiorniki, system ppoż.; −3…+3 °C; maks. 9,3 kW",
   "dobor": "Frytki z własnych ziemniaków – atrakcja, duże przyłącze."
  },
  {
   "id": "ole_ramen",
   "marka": "OLE",
   "linia": "OLE",
   "nazwa": "OLE RAMEN",
   "klucze": [
    "ole:ole_ramen",
    "vf:ole_ramen"
   ],
   "typ": "zupy z gorącą wodą",
   "dane": "1350 × 768 × 1920 mm, 310 kg; spirale do 8 wyborów na 6 rzędach; gorąca woda; telemetria",
   "dobor": "Zupy instant – nie typowo rolnicze."
  },
  {
   "id": "ole_cafetin",
   "marka": "OLE",
   "linia": "OLE",
   "nazwa": "OLE CAFETÍN 2.0",
   "klucze": [
    "ole:ole_cafetin",
    "vf:ole_cafetin"
   ],
   "typ": "kawa z ziaren na blat",
   "dane": "395 × 576 × 650 mm, 31,5 kg; espresso, rozpuszczalne, herbata, woda; ekran 7\"",
   "dobor": "Najtańsza kawa: agroturystyka, sklepik."
  },
  {
   "id": "ole_400",
   "marka": "OLE",
   "linia": "OLE",
   "nazwa": "OLE 400",
   "klucze": [
    "ole:ole_400",
    "vf:ole_400"
   ],
   "typ": "kawa wolnostojąca",
   "dane": "620 × 735 × 1630 mm, 132,5 kg; do 32 napojów, do 400 kubków; 1,8–2,25 kW; bez wody wymaga kitu autonomii",
   "dobor": "Kawa na kubki w punkcie z ruchem."
  },
  {
   "id": "ole_in_one",
   "marka": "OLE",
   "linia": "OLE",
   "nazwa": "OLE IN ONE",
   "klucze": [
    "ole:ole_in_one",
    "vf:ole_in_one"
   ],
   "typ": "kawa + 8 spiral",
   "dane": "820 × 680 × 2005 mm, 155 kg; gorące napoje + 8 spiral na 4 półkach; woda 3/4\" 0,5–6,5 bar (lub kit autonomii)",
   "dobor": "Kawa i kilka przekąsek w jednym, małe miejsce."
  },
  {
   "id": "ole_protein",
   "marka": "OLE",
   "linia": "OLE",
   "nazwa": "OLE PROTEIN",
   "klucze": [
    "ole:ole_protein",
    "vf:ole_protein"
   ],
   "typ": "shake'i proteinowe",
   "dane": "664 × 720 × 1855 mm, 150–180 kg; 4 miksery, 8 pojemników po 4 kg; ekran 27\"; 2,7 kW",
   "dobor": "Siłownie – nie dla gospodarstw."
  }
 ]
};
