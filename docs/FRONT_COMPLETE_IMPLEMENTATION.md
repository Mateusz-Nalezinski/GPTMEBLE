# FRONT COMPLETE — rejestr implementacji

Baza: PR#20, a53f73f; zawiera PR#19 b584f80 i wcześniejszy stos implementacji.
Gałąź feat/front-complete. Fetch potwierdził czysty katalog i brak nowszej implementacji.
Dokument nadrzędny przeczytany w całości. Status całego etapu: **PARTIAL**.
Nie jest to gotowość produkcyjna i nie rozpoczyna szuflad.

## Przekrój 1 — jawny FrontAssembly / geometria / ruch / Studio

Nowy frontVersion3 w niezmienionym schemaVersion3/layout3. Domyślne zachowanie
starszych frontów i publiczne v1/v2 bez zmian. Nowe pola wymagają znacznika3.
Mechanizmy: swing/lift-up/drop-down/fold-up/up-over/parallel-up/fixed. HF-type
jest jednym logicznym zespołem z formatkami a (górna) i b (dolna), poziomym
podziałem, wspólnym driverem i ruchomą osią środkową. Nie jest to solver OEM.
Graf parent/driver zasila wspólny motionTransform/poseAssembly, rzeczywiste
meshe Three, kontrolę i eksport. Sztywne płyty nie zmieniają wymiarów podczas ruchu.
HS-type ma translację i obrót; HL-type zachowuje orientację. Front stały nie ma ruchu.

Osobna grubość, nadpisania obu płyt, nierówny podział, szczeliny na krawędziach,
pozycja/orientacja uchwytu, jawne wystawanie, masa użytkownika lub gęstość i masa
akcesoriów. Bez zgadywania gęstości. Opis gotowości rozdziela dane projektowe
od mechaniki, zakupów i produkcji. Braki mocowań są jawne, nie tworzą otworów.
Montaż uchwytu używa istniejącego planu i generatora UVN, nie osobnej kalkulacji.
Usuwanie płyt odłącza ich bindings w jednej transakcji z ostrzeżeniem; duplikowanie
przenosi referencje na kopię. Import z uszkodzoną zależnością nadal jest atomowy.

Studio ma warianty graficzne i rozszerzone właściwości w tym samym lewym panelu,
PL/EN, bez nowego Lab. Niezależne otwarcie panelu lub sprzężonego zespołu to stan
widoku przez api.setFrontOpening(id,0..1), nie zmiana dokumentu/historii.
Cofnięcie zmian dokumentu resetuje ruch. Stary set_door_angle otwiera cały korpus
oraz czyści nadpisania poszczególnych frontów. Nowy kontrakt i przykłady generuje
npm run schema do docs/FRONT_AI_CONTRACT.md oraz public/fronts.

## Źródła i otwarte bramki

- GTV ZM-FCHC090/080/070BEO: własna analiza karty ZM-FCHC, PDF2,
  SHA256 b90fd2f5276cf8aebefdfbd8db443c374362cafad83c7866e1b801a4ff23485f.
  Nie mylić z katalogowym FCHC09/08/07 bez dodatkowego0. Odczyt tabeli: full NF14/15/16
  z K3/4/5, half NF5/6/7 z K3/4/5, inset NF−2/−1/0 z K4/5/6; puste komórki
  nie są interpolowane. Dla wpustu A=37+Gf+1,5. Brak osi i pełnych mocowań.
  W nowej referencji pilot puszki jest unknown: oznaczenie Ø2 dotyczy sekcji
  montażu prowadnika, nie dowodzi średnicy otworu pilotującego w puszce.
- Blum HF top: TD-142/3 EN/06.26,16stron, własna analiza stron2–4 i9–11;
  https://www.blum.com/file/me55579279_td_dok_bau?country=eu&language=en,
  SHA256 ac034abc5ebddc3f2fcd42b352165d802e464e84446259c32aa7ee4c004f5615.
  Źródło podaje zakresy LF, KH, komponenty i wybrane wiercenia. Nie dowodzi
  rzeczywistych osi kinematycznych całego mechanizmu. HF i HF top nie są zamienne.
- Oryginały PDF i wyrenderowane strony OEM pozostają lokalnie ignorowane.
  Publikujemy własne dane, kod i rendery. Nie dołączamy STEP/OBJ OEM.

Poniższy przekrój kontynuuje implementację Hardware Authoring P1 i geometrii P1.
Niezależne próby zwykłego ChatGPT + nowy PDF (3 rodziny) oraz test laika: NOT_RUN.
Nie przedstawiać fixture jako wyników AI ani ruchu koncepcyjnego jako kinematyki OEM.

## Weryfikacja bieżącego przekroju

Pierwszy zestaw:88/88 unit w4plikach (12 nowych + regresje custom-fronts,
section-doors i authoring). Lint/typecheck i build PASS w trakcie implementacji.
Kolejne wyniki i commity są dopisywane po rzeczywistym wykonaniu.

## Przekrój 2 — Hardware Authoring v2 i dobór w Studio

Zamknięty `authoringVersion:2`, szablon `front.system@1`, zachowuje P0/v1.
Wspólny ograniczony evaluator faktów/AST wydzielono z dotychczasowego kompilatora.
Bez eval, skryptów, pobierania kodu, drugiego Cabinet i nowego Lab. Wersja2 dodaje
komplety części, zakresy gabarytu/grubości/masy/LF, osadzenie, sposób otwierania,
minimalny luz, kotwice do rzeczywistych płyt UVN, graf rodzic/dziecko i oddzielne
reprezentacje wizualne, kontrolne i technologiczne. Limity:12 przegubów,
100 brył/operacji,128 parametrów,256000 bajtów. Obrót X/Y, przesuw Z; nie jest to
solver zamkniętych pętli OEM ani fizyka sprężyn.

`compileFrontSystem` sprawdza jednostki, źródła, konflikty, cykle i referencje.
Lokalna biblioteka ma atomowe konflikty wersji. Ręczna definicja jest osadzona
w `frontVersion3.hardwareSystem.definition`; czysty import nie potrzebuje
localStorage ani rekompilacji aplikacji. Inne tryby: auto/generic/none.
Nie mieszamy jej niejawnie ze starym ręcznym zawiasem. Usuwanie frontu usuwa
osadzony zestaw razem z dokumentem; undo go odtwarza. Stare bindings P0 są
odłączane z ostrzeżeniem, jeśli znika przypisana płyta.

Polityka `front-hardware@1` ocenia rzeczywiste krawędzie, grubości, NF/K bez
interpolacji, rodzaj otwierania, zakresy, masę i kompletność. Remis rozstrzyga
stabilny klucz produktu. Manual nie jest zastępowany. Dobór częściowy nie jest
kwalifikacją nośności ani zamówienia; braki pozostają w `missing`.

Adapter ponownie używa `resolveHingeFit`, `resolveAuthored`, Assembly, migracji
UVN, Drawing DTO i SVG. Wpust przelicza A od czoła boku na odległość od tylnej
powierzchni frontu. Liczba2–6 i rozmieszczenie stanowisk pozostają jawną regułą
warsztatową/nadpisaniem, nie potwierdzeniem nośności. Wkręt ma trzon i główkę
tylko przy znanych, zaufanych wymiarach, stosie mocowania i konwencji długości.
Unknown nie jest uzupełniane wymiarem nominalnym. Brak niekontrolowanego CSG.

Import i wybór są w zwiniętym panelu frontu. Ten sam komponent działa w istniejącym
Hardware Authoring Lab; normalny przepływ nie wymaga Lab. Pobierane instrukcje:
[Front Quick Start](FRONT_QUICK_START.md), [pełny kontrakt](FRONT_AI_CONTRACT.md),
[Hardware v2](hardware/authoring/FRONT_SYSTEM_AI_CONTRACT.md).
Wszystkie generuje `npm run schema` z rzeczywistych definicji.

## Przekrój P1 — geometria i kontrola

Szczeliny, nierówne podziały, materiały, grubości, słoje i okleiny są danymi płyt.
Uchwyt ma X/Y/orientację i wspólne operacje. Jawne wystawanie rozszerza dopuszczalny
obrys; samo nie powiększa frontu — nadal zmienia się jego rozmiar/pozycję.
Moduł layout3 może mieć `frontSetback`: minimalne cofnięcie od czoła korpusu,
nigdy automatyczne wydłużenie za wpustem. Stare layout1/2 nie przyjmują tego pola.
Podgląd i formatki używają tej samej głębokości; zachowano korektę #19.

`inspectMotionRange` uwzględnia aktualny stan innych frontów, driver i hierarchię.
Nowe grafy zagęszczają próbki przy zmianie wykrytych kolizji. Konserwatywna obwiednia
sumuje ograniczenia prędkości całego łańcucha, także trajektorii HL/HS; może silnie
nadraportować. Próbki nie certyfikują prześwitu rzeczywistego mechanizmu. Otoczenie
obejmuje tylko elementy obecne w projekcie, nie niezamodelowany sufit/ścianę.
Eksport pozostaje domyślnie zamknięty.

## Macierz rzeczywistego stanu

| Wariant / funkcja | Geometria / UI / zapis | Mechanika i technologia | Bramka |
|---|---|---|---|
| Lewe/prawe, dwa skrzydła, nierówne | Działa, osobne ID i otwarcie | GTV090 dokładne NF14/15/16; cup/plate/UVN; brak nośności i pełnych wkrętów | PARTIAL |
| Bliźniacze na przegrodzie | Działa, obie strony tej samej płyty | GTV080 NF5/6/7; test A/B; NF7,5 niepotwierdzone | PARTIAL |
| Wpust i mieszany układ | Działa z lokalnym cofnięciem | GTV070 NF−2/−1/0, A=37+Gf+1,5; NF−3 brak danych | PARTIAL |
| Górna HK-type | Działa | HK top zakres LF i osobna reguła masy; brak pełnego montażu i osi | CONCEPTUAL / PARTIAL |
| Dolna | Działa | GTV DESIGN jako częściowa podpora; osobny zawias wymagany | CONCEPTUAL / PARTIAL |
| Łamany HF-type | Jeden zespół, dwie formatki, słoje/okleiny, wspólne otwarcie | Sztywne płyty i ruchoma oś środkowa testowane; HF top referencja częściowa, bez pętli OEM | CONCEPTUAL / PARTIAL |
| HS / HL | Działa, różne trajektorie | HS obrót+translacja; HL zachowuje orientację; bez kwalifikowanego zestawu OEM | CONCEPTUAL |
| Stały | Działa, brak ruchu | Deklaratywne mocowania możliwe; brak referencji producenta zatwierdzonej dla konfiguracji | PARTIAL |
| Push-to-open | Intencja i walidacja zgodności/luzu | Zwykłe zestawy nie są podstawiane; brak kompletnego mechanizmu referencyjnego | NOT IMPLEMENTED jako rzeczywisty zestaw |
| Szerokokątny165° | Stare biblioteki zachowane | Nie dodano kwalifikowanego nowego przekroju165° | NOT IMPLEMENTED |
| Runtime JSON v2 | Studio + istniejący Lab + przenośny zapis | Bez kodu SKU przez wspólne Assembly/UVN/3D | IMPLEMENTED, test syntetyczny |
| Rzeczywisty ChatGPT / laik | Protokół poniżej | Fixture i Playwright nie zastępują odbioru | NOT_RUN |

Design-ready nie znaczy mechanics-ready, ordering-ready ani production-ready.
Nowe wyniki pozostają jawnie nieprodukcyjne. **P0 i P1 nie są DONE. FRONT COMPLETE
pozostaje PARTIAL. Szuflady nie są rozpoczynane.**

## Dodatkowe źródła

- HK top: [oficjalna karta EN w wydaniu kanadyjskim, PDF2](https://d2.blum.com/services/BEC003/me171192_td_dok_bau_%24sen-ca_%24aof_%24v1.pdf),
  SHA256 `c6c83b864ec856b2ba21f65195b8694660371b718a88ae710f1da03c838e5e3e`.
  Referencja22K2510: LF930–2800, max18kg przy dwóch mechanizmach. Metoda liczy
  uchwyt podwójnie; massKg zawiera go raz, więc wymaga dodatkowego handleMassKg.
  Nie przenosimy tej metody na HF ani wersję TIP-ON.
- GTV DESIGN PD-GPD03-005: [karta PDF1–2 / druk80–81](https://assets.gtv.com.pl/assets/attachments/karta_techniczna/Karta_techniczna_2020_82-85.pdf),
  SHA256 `c6ed699005ca28c26f0f56829189e0d280d426c8a45bafb0576aae3f601655cc`.
  Komplet zawiera mocowania i4 wkręty4×16; wymaga osobnego zawiasu. Orientacyjne
  kąty zależą od zawiasu. Nie zamieniamy wykresu w tabelę nośności. H/L wymagają
  walidacji punktów odniesienia przed emisją wierceń. Wymiary główek i pilotów unknown.

Nazwy `*-reference` identyfikują konfigurację planowania, nie nowe SKU producenta.
Komponenty podają rzeczywiste SKU, gdy są potwierdzone. Nie powiększano masowo
historycznej biblioteki95 konfiguracji. Oryginały PDF/STEP i rendery stron OEM
pozostają poza Git; zrzuty aplikacji są własne.

## Otwarte dane i dokładny punkt wznowienia

1. HF top: komplet osi i sztywnych ogniw, ramiona, zawiasy górne/środkowe,
   prowadniki, mocowania, reguła liczby zawiasów i dopuszczalny nierówny podział.
   Odtworzyć pętlę w całej drodze; obecny graf nie jest OEM.
2. GTV090/080/070: główki, konwencja długości, piloty/głębokości, tolerancje,
   marginesy i obciążenia. NF7,5 iNF−3 są luką, nie powodem zmiany szczeliny mebla.
3. HK i dolna: pełna konfiguracja zawiasów/podpór, punkty montażu i ograniczenia.
   Nie dodawać sprężyny gazowej do każdego typu.
4. HS/HL,165°, stałe i push: kompletne referencje, kinematyka, osadzenie, skok/luz
   i fizyczna kwalifikacja. Widoczny wariant nie dowodzi kompletnego zestawu.
5. Jeśli potrzebne: zweryfikowane zamknięte pętle w deklaratywnych rodzinach;
   obecny szablon nie jest takim solverem.
6. Rzeczywisty odbiór AI i UX. Bez zamknięcia tych bramek nie ogłaszać DONE.

## Protokół niezależnego odbioru AI / UX — NOT_RUN

Trzy oddzielne przypadki: nowy zawias, podnośnik/klapa, uchwyt lub zespół łamany.
Operator wybiera wcześniej niewykorzystaną stronę PDF, zapisuje hash, wydanie,
strony i datę. Zwykły ChatGPT dostaje wyłącznie pobrany kontrakt i materiał,
bez orakli/testów lub pomocy Codexa. Zachować model, datę, prompt i surową odpowiedź.
Importować w istniejącym Lab/Studio, sprawdzić closed/mid/open, przypisać do frontu,
eksportować i odtworzyć w czystym profilu. Oddzielić błędy AI, schematu, silnika,
brak obsługi i brak danych. Nie publikować OEM/danych klienta bez uprawnienia.
Fixture SYNTHETIC nie jest wynikiem pomiaru AI. Laik tworzy drzwi i łamany front
bez SKU/Lab; zapisać czas, błędy i pomoc. Playwright tego odbioru nie zastępuje.

## Weryfikacja rdzenia

523/523 Vitest (24 pliki), lint i typecheck PASS. Pełny przebieg przeglądarkowy,
pomiary, media i commity są dopisywane po zakończeniu rzeczywistych kontroli.
Nie zalicza się przebiegów na nieaktualnym dist.


## Wyniki końcowego sprawdzenia przekroju

PR: [#22](https://github.com/Mateusz-Nalezinski/GPTMEBLE/pull/22).
Implementacja `547a2f8bc3a783a1d374911e470f89c80c5d82e1`, poprawka wyboru
rzeczywistej płyty zakotwiczenia `40ab527bf0efcbe1ca10901e8c93e0657acd4004`.
Importowane bryły i wkręty przekazują teraz stabilny mountedPartId do raycastu
Three; kliknięcie nie wybiera przypadkowo pierwszej płyty korpusu.

| Kontrola | Rzeczywisty wynik |
|---|---|
| lint, typecheck, schema, build | PASS |
| Pełny Vitest po poprawce | 525/525,24 pliki,52,67s lokalnie |
| Pełny Playwright | 90/90,18,4min na Windows/SwiftShader |
| Ponowny test nowego przepływu po doprecyzowaniu danych | 3/3,1,2min |
| Benchmark65 (reference, nie rzeczywisty AI) | 55 pass +10 oczekiwanych unsupported;0 błędów AI/engine/schema |
| Pakiet początkowy | 188,42 KiB gzip,limit500 PASS |
| Silnik1000 płyt / formatki | p95 15,674 /9,396ms |
| Pointer→zmiana bounds Three | median10,7 /p95 26,1ms; nie jest to GPU paint/INP |
| Orbit1000 płyt | 6,81 FPS,SwiftShader; typowe sprzętowe GPU NOT_RUN |
| Katalog95 / pełny resize / SVG | p95 145,269 /2,129 /0,961ms; Node, nie pomiar GPU |
| Historyczne v1/v2, golden i archiwa benchmarków | bez zmian |

Środowisko lokalne: Node24.23.0,Windows10.0.19045,i5-6300U,4 logiczne CPU,
23,4GiB RAM,Chromium159/ANGLE SwiftShader. Nie utożsamiamy wyniku programowego
renderera z celem30 FPS na sprzętowej karcie. Ostrzeżenie Vite o nieskutecznym
podziale dynamicznego importu jest jawne; budowa i budżet przechodzą.

CI kodu547a2f8: [Alpha checks — SUCCESS](https://github.com/Mateusz-Nalezinski/GPTMEBLE/actions/runs/48179037428).
Bieżące kontrole późniejszych commitów są widoczne w PR#22; nie przypisujemy
wyniku zakończonego runu innemu hashowi. Workflow sprawdza generowane kontrakty,
całą regresję, benchmarki/referencje, budżety i publikuje artefakty testowe.
Nie uruchamia wdrożenia tej gałęzi.

[Zrzuty i filmy](screenshots/front-complete/README.md) obejrzano w aplikacji.
Filmy pokazują koncepcyjny HF-type i niezależne skrzydła/HL/HS, nie certyfikowane
mechanizmy OEM. Mały podgląd może ucinać obrys daleko otwartego frontu; dostępne
są istniejące powiększenie, dopasowanie i kamera. Okleiny obu członów są danymi
JSON; pełny, dedykowany edytor ich wszystkich krawędzi nie został tu dodany.
Uchwyt2-punktowy zachowuje działającą technologię; nowy przekrój uchwytu1-punktowego
pozostaje brakiem P1. Skrajne rozmiary i brak dozwolonych stanowisk mocowania
wymagają diagnozy, nie samowolnego przesunięcia osi producenta.

Próba dostępu do niezależnego ChatGPT: browser-act CLI nie jest zainstalowane;
wbudowana przeglądarka nie zainicjalizowała środowiska (kernel assets / os error3).
Nie otwarto sesji modelu, nie odczytywano profilu ani danych uwierzytelniających.
Nie instalowano dodatkowej infrastruktury. Dlatego rzeczywisty pomiar3 modeli/
przypadków pozostaje NOT_RUN; dostępny jest pakiet i protokół odbioru ręcznego.

Całość **PARTIAL**. Ten raport nie zamyka bramek OEM, AI ani laika i nie jest
zgodą na szuflady. Repozytorium pozostaje działające; kod i dowody są w PR,
bez automatycznego scalenia i wdrożenia.
