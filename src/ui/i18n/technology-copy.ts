import { technologyExtra } from "./technology-extra";
/* Presentation translations only. Original DTOs and exports retain their source data. */
export const technologyCopy: Readonly<Record<string, string>> = {
  ...technologyExtra,
  "Projekt jest za duży do zapisu lokalnego (2 MiB).":
    "The project exceeds the 2 MiB local storage limit.",
  "Nie udało się zapisać lokalnie. Pamięć może być pełna lub zablokowana. Wyeksportuj JSON.":
    "Could not save locally. Storage may be full or blocked. Export JSON.",
  "Adapter obsługuje wyłącznie cabinet.basic v1.":
    "The adapter only supports cabinet.basic v1.",
  "Brak montażu SKU; tryb ": "No SKU mounting; mode ",
  "Nieprawidłowy montaż.": "Invalid mounting.",
  "Wymagana podpórka trzpieniowa.": "A pin-type shelf support is required.",
  "Nieznana wysokość styku podpórki z półką.":
    "Unknown contact height between support and shelf.",
  "Niezgodna grubość półki.": "Incompatible shelf thickness.",
  "Trzpień nie mieści się w boku.": "The pin does not fit in the side panel.",
  "Reguła nominalna wymaga luzu półki co najmniej 0,6 mm na kołnierz; potwierdź tolerancję.":
    "The nominal rule requires at least 0.6 mm shelf clearance for the collar; verify tolerance.",
  "Brak miejsca na dwie kolumny podpórek.": "No room for two support columns.",
  "Poziom podparcia poza światłem korpusu.":
    "Support level is outside the cabinet interior.",
  "Przekroczony limit100 intencji montażu; zmniejsz zakres wyposażenia.":
    "Limit of 100 mounting intents exceeded; reduce equipment scope.",
  "Połączenie nie obsługuje grubości płyty.":
    "The joint does not support this board thickness.",
  "Brak miejsca na stacje połączeń.": "No room for joint stations.",
  "Konfirmat nie sięga drugiej płyty.":
    "The confirmat does not reach the second board.",
  "Za mała szerokość płyty dla tego łącznika.":
    "The board is too narrow for this fastener.",
  "Przekroczony limit100 połączeń; brak częściowego montażu korpusu.":
    "Limit of 100 joints exceeded; partial carcass assembly is not generated.",
  "Brak potwierdzonego trzpienia i osadzenia mimośrodu; współrzędne unknown.":
    "No verified cam pin and insertion depth; coordinates remain unknown.",
  "Brak potwierdzenia pilotów, pasowania i wytrzymałości.":
    "Pilot holes, fit and strength are unverified.",
  "Półka stała: połączenie z bokami wspólnym systemem korpusu; kwalifikacja wierceń pozostaje unknown.":
    "Fixed shelf: joins the sides using the carcass joint system; drilling qualification remains unknown.",
  "Półka stała wymaga zgodnego systemu łączenia korpusu.":
    "A fixed shelf requires a compatible carcass joint system.",
  "Zgodna rodzina i geometria; ranking kompletności danych.":
    "Compatible family and geometry; ranked by data completeness.",
  "Niezgodność.": "Incompatible.",
  "Ręczny wybór zachowany: ": "Manual choice preserved: ",
  "Nieprawidłowe wyposażenie.": "Invalid equipment.",
  "Wyposażenie wskazuje inną szafkę.":
    "Equipment refers to a different cabinet.",
  "Wersja biblioteki nie odpowiada zapisanej intencji wyposażenia.":
    "The catalogue version does not match the stored equipment intent.",
  "Reguła cabinet-core@1 wymaga przypiętego katalogu2.1.0; basic-door@1 zachowuje2.0.0.":
    "Rule cabinet-core@1 requires catalogue 2.1.0; basic-door@1 keeps 2.0.0.",
  "Niekompletne dane geometrii montażowej produktu.":
    "Incomplete product mounting geometry.",
  "Brak obsługi wskazanego produktu.": "This product is not supported.",
  "Jawnie wyłączono wyposażenie; wymaganie konstrukcyjne wymaga decyzji użytkownika.":
    "Equipment explicitly disabled; the construction requirement needs a user decision.",
  "Tryb ogólny: brak potwierdzonego SKU, geometrii montażu i wierceń.":
    "Generic mode: no verified SKU, mounting geometry or drilling.",
  "Nie znaleziono jednej ciągłej płyty pod zawiasy tych drzwi.":
    "No single continuous panel supports the hinges of these doors.",
  "Puszki zawiasów nie mieszczą się na froncie.":
    "Hinge cups do not fit on the front.",
  "Punkty mocowania zawiasów wychodzą poza podporę frontu.":
    "Hinge fastening points extend beyond the front support.",
  "Długości śrub, piloty i nośność wymagają potwierdzonych danych. Liczba i pozycje zawiasów to jawna reguła rozmieszczenia warsztatowego, bez potwierdzenia obciążenia.":
    "Screw lengths, pilots and loads need verified data. Hinge count and positions are an explicit workshop layout rule, without load confirmation.",
  "Geometria półki istnieje; sposób podparcia i mocowania nie jest jeszcze rozwiązany automatycznie.":
    "Shelf geometry exists; support and fastening have not yet been resolved automatically.",
  "Połączenia korpusu nie zostały automatycznie zatwierdzone.":
    "Carcass joints have not been approved automatically.",
  "Siatka półki blisko mocowania zawiasu; sprawdź średnice, tolerancje i bryły. Promień przeglądu8 mm jest regułą warsztatową, bez certyfikacji prześwitu.":
    "Shelf grid is near a hinge fastening; check diameters, tolerances and bodies. The 8 mm review radius is a workshop rule, not clearance certification.",
  "Brak szafki dla wyposażenia.": "No cabinet for this equipment.",
  "Nieprawidłowy luz montażowy półki.": "Invalid shelf mounting clearance.",
  "do góry": "upwards",
  "w dół": "downwards",
  "Powtórzony klucz szuflady.": "Duplicate drawer key.",
  "Włącz automatyczne mocowania układu v2.":
    "Enable automatic mounting in layout v2.",
  "Niezgodna przypięta wersja katalogu.":
    "Incompatible pinned catalogue version.",
  "Nie znaleziono jednoznacznej płyty podpierającej krawędź modułu.":
    "No unique panel supports this element edge.",
  "Mocowanie modułu jest jawnie wyłączone.":
    "Element fastening explicitly disabled.",
  "Za mała wspólna głębokość na dwie stacje reguły fixed-joints@1 (odsunięcie50 mm).":
    "Insufficient shared depth for two fixed-joints@1 stations (50 mm offset).",
  "Kołki: przeciwna powierzchnia jest zasłonięta przez inną płytę.":
    "Dowels: the opposite face is covered by another board.",
  "Konfirmaty: dostępna przeciwna powierzchnia, zgodny zasięg nominalny.":
    "Confirmats: opposite face accessible, nominal reach compatible.",
  "Jawny system użytkownika; nie podmieniono ręcznego wyboru.":
    "Explicit user system; manual choice has not been replaced.",
  "Łącznik nie mieści się w rzeczywistych płytach.":
    "The fastener does not fit within the actual boards.",
  "Osadzenie nominalne kołka nie mieści się w dwóch płytach. Podaj potwierdzone osadzenie lub wybierz inny łącznik.":
    "Nominal dowel insertion does not fit in both boards. Enter verified insertion or choose a different fastener.",
  "Niezgodna grubość płyty.": "Incompatible board thickness.",
  "Kołki: brak konfirmatu o nominalnym zasięgu mieszczącym się w dwóch płytach. Odrzucone kandydatury zachowano w śladzie doboru.":
    "Dowels: no confirmat has nominal reach fitting both boards. Rejected candidates remain in the selection trace.",
  "Niezgodny łącznik.": "Incompatible fastener.",
  "Nieznany podział osadzenia kołka; wyśrodkowany model3D jest tylko przybliżeniem, nie wynikiem z głębokości otworów.":
    "Unknown dowel insertion split; the centred 3D model is approximate, not derived from hole depths.",
  "Osadzenie kołka nie mieści się w płycie lub w zadanych otworach.":
    "Dowel insertion does not fit in the board or specified holes.",
  "Suma głębokości otworów jest mniejsza niż długość kołka.":
    "The sum of hole depths is less than the dowel length.",
  "Brak miejsca na osobne stacje kołków i konfirmatów.":
    "No room for separate dowel and confirmat stations.",
  "Nie znaleziono wolnej stacji mocowania. Zmień system połączenia lub układ; ręcznego wyboru nie zastąpiono.":
    "No free fastening station found. Change joint system or layout; the manual choice is preserved.",
  "Przekroczony limit800 mocowań korpusu.":
    "Limit of 800 cabinet fasteners exceeded.",
  "Nominalne osadzenie w dwóch wskazanych płytach; nie zatwierdza pasowania.":
    "Nominal insertion in the two specified boards; does not approve fit.",
  "GPTMEBLE fixed-joints@1 — reguła rozmieszczenia warsztatowego":
    "GPTMEBLE fixed-joints@1 — workshop layout rule",
  "Parametry procesu jawnie wpisane przez użytkownika":
    "Process parameters explicitly supplied by the user",
  "Zakres grubości i materiałów, tolerancje oraz wytrzymałość połączeń wymagają potwierdzenia.":
    "Thickness and material ranges, tolerances and joint strength need verification.",
  "Bez danych pilotów i osadzenia rysunki pokazują znaki ?, nie gotowe wiercenia.":
    "Without pilot and insertion data, drawings show ? rather than ready-to-use drilling.",
  "Dostęp narzędzia i kolejność składania wymagają weryfikacji; sprawdzono jedynie zasłonięcie punktu wejścia.":
    "Tool access and assembly sequence need verification; only entry-point obstruction was checked.",
  "Niepoprawna liczba półek lub frontów.":
    "Invalid number of shelves or fronts.",
  "Powtórzone klucze lub licznik kluczy nie zachowuje historii.":
    "Duplicate keys or key counter does not preserve history.",
  "Ten korpus ma wyposażenie montażowe. Adapter układu nie obsługuje jeszcze indywidualnych luzów i wierceń.":
    "This cabinet has mounting equipment. The layout adapter does not yet support individual clearances and drilling.",
  "Szafka wisząca": "Wall cabinet",
  Słupek: "Tall cabinet",
  Regał: "Shelving unit",
  "Szafa z półkami": "Wardrobe with shelves",
  "Powtórzona wersja presetu; nie można zastąpić istniejącej definicji.":
    "Duplicate preset version; existing definitions cannot be replaced.",
  "Przekroczono 16 poziomów dziedziczenia presetów.":
    "Preset inheritance exceeds 16 levels.",
  "Korpus nie ma jawnego układu drzwi przestrzeni.":
    "The cabinet has no explicit section-door layout.",
  "Klapa góra/dół: brak zweryfikowanego zestawu zawiasów, podpór/podnośników i ich wierceń. Ruch jest koncepcyjny. Ręczny wybór pozostaje zapisany.":
    "Up/down flap: no verified hinge, support/lift and drilling set. Motion is conceptual. The manual choice remains stored.",
  "Front wpuszczany: brak potwierdzonego zestawu K/H dla tego montażu. Nie stosujemy danych zawiasu nakładanego. Ręczny wybór pozostaje zapisany.":
    "Inset front: no verified K/H set for this mounting. Overlay hinge data is not used. The manual choice remains stored.",
  " Rozmieszczenie frontVersion2 według section-fronts@2.":
    " FrontVersion2 layout follows section-fronts@2.",
  "Własny łącznik w przypisanym otworze; nominalny kontakt, bez kwalifikacji pasowania.":
    "Own fastener in its assigned hole; nominal contact, no fit qualification.",
  "Koncepcyjny ruch frontu bez zweryfikowanego mechanizmu. Nie potwierdza kinematyki, podparcia, nośności ani prześwitu.":
    "Conceptual front motion without a verified mechanism. Does not confirm kinematics, support, load or clearance.",
  "Mocowanie drzwi blisko połączenia wnętrza. Promień przeglądu8 mm jest regułą warsztatową; nieznane głębokości i tolerancje nie potwierdzają prześwitu.":
    "Door fastening near an interior joint. The 8 mm review radius is a workshop rule; unknown depths and tolerances do not confirm clearance.",
  "GPTMEBLE section-fronts@2 — zakres, wpust, własne rozmiary i koncepcyjny ruch klapy":
    "GPTMEBLE section-fronts@2 — coverage, inset fit, custom dimensions and conceptual flap motion",
  "Brak dopasowanego zawiasu; ruch koncepcyjny nie jest analizą mechanizmu.":
    "No matching hinge; conceptual motion is not a mechanism analysis.",
  "Zbyt wiele operacji na jednym podglądzie SVG; wybierz mniejszy zakres.":
    "Too many operations for one SVG preview; choose a smaller scope.",
  "PODGLĄD • NIE ZATWIERDZONO DO WYKONANIA • brakujące dane: ?":
    "PREVIEW • NOT APPROVED FOR MANUFACTURING • missing data: ?",
  " — widok odwrócony": " — mirrored view",
  słoje: "grain",
  "Nr | ID operacji / okucia | strona | U, V [mm] | średnica / głębokość | status":
    "No. | operation / hardware ID | face | U, V [mm] | diameter / depth | status",
  "Pozostałe uwagi: patrz model danych JSON.":
    "More notes: see the JSON data model.",
  "Zmiana szerokości szafki": "Cabinet width change",
  "Połączenie konfirmatami": "Confirmat joint",
  "Mimośrody i kołki": "Cam locks and dowels",
  "Rząd podpórek": "Shelf support row",
  "Nóżki pod wieńcem": "Feet below bottom panel",
  "Celowa kolizja otworów": "Intentional hole collision",
  "Wiercenie krawędziowe": "Edge drilling",
  "Obrócona szafka": "Rotated cabinet",
  "Operacja wskazuje inną formatkę.": "Operation refers to a different panel.",
  "Jawna migracja v1; fizyczny punkt wejścia zachowany.":
    "Explicit v1 migration; physical entry point preserved.",
  "Brak współrzędnych v1.": "Missing v1 coordinates.",
  "v1 nie deklaruje minimalnego odsunięcia.":
    "v1 does not declare minimum edge distance.",
  "v1 nie deklaruje minimalnego pozostałego materiału.":
    "v1 does not declare minimum remaining material.",
  "Brak jawnego przypięcia mocowania do operacji v1.":
    "No explicit fastening assignment to a v1 operation.",
  "Sprzeczna głębokość przelotowa v1.": "Contradictory v1 through-hole depth.",
  "Jawne dane warsztatowe użytkownika; nie dane producenta.":
    "Explicit user workshop data; not manufacturer data.",
  "Wymagany konfirmat lub kołek.": "A confirmat or dowel is required.",
  "Oś styku rzeczywistych płyt według fixed-joints@1.":
    "Actual board contact axis according to fixed-joints@1.",
  "Konkretny łącznik tej stacji.": "Specific fastener for this station.",
  "Brak głębokości osadzenia łba.": "Missing head seat depth.",
  "Brak potwierdzonego kąta pogłębienia.": "No verified countersink angle.",
  "Oś wspólnego montażu.": "Shared mounting axis.",
  "Nieprawidłowe obsadzenie rzędu podpórek.":
    "Invalid shelf support row population.",
  "Powtórzone ID intencji.": "Duplicate intent ID.",
  "Nieprawidłowa intencja adaptera v1.": "Invalid v1 adapter intent.",
  "Operacja użytkownika wymaga authority: workshop.":
    "User operations require authority: workshop.",
  "Zakres grubości dotyczy boku szuflady, nie tej płyty korpusu.":
    "Thickness range applies to the drawer side, not this carcass board.",
  "Niepotwierdzony zakres grubości płyty.": "Unverified board thickness range.",
  "Nieobsługiwana grubość płyty.": "Unsupported board thickness.",
  "Połączenie dwóch płyt wymaga intencji joint i obu rzeczywistych płyt.":
    "Joining two boards requires a joint intent and both actual panels.",
  "Montaż wpuszczany wymaga przedniej krawędzi U1 pionowego boku; inny wariant pozostaje nieobsługiwany.":
    "Inset mounting requires the front U1 edge of a vertical side; other variants are unsupported.",
  "Za mała przestrzeń między krawędzią korpusu a frontem na wymagany docisk push-to-open.":
    "Insufficient space between carcass edge and front for the required push-to-open travel.",
  "Niepotwierdzony skok i położenie końcówki w spoczynku; animacja mechanizmu nie jest dostępna.":
    "Unverified stroke and tip rest position; mechanism animation is unavailable.",
  "Brak powiązania rzeczywistej płyty: ": "No actual panel binding: ",
  "Rząd wymaga podpórki półki.": "A row requires a shelf support.",
  "Rozstaw rzędu i odległość od krawędzi są intencją użytkownika, nie regułą producenta.":
    "Row pitch and edge distance are user intent, not manufacturer rules.",
  "Nieobsługiwana rodzina połączenia.": "Unsupported joint family.",
  "Ten szablon łączy pionowy bok YZ z poziomą płytą XZ.":
    "This template joins a vertical YZ side to a horizontal XZ panel.",
  "Płyty nie stykają się krawędzią.": "Boards do not meet at an edge.",
  "Stacja połączenia poza wspólną głębokością.":
    "Joint station outside the shared depth.",
  "Wybierz zgodny trzpień; brak potwierdzonego osadzenia i odległości od krawędzi blokuje współrzędne.":
    "Choose a compatible pin; unverified insertion and edge distance prevent coordinate generation.",
  "Nieprawidłowe boki prowadnic.": "Invalid runner sides.",
  "Nieobsługiwana lub niepotwierdzona grubość boku szuflady.":
    "Unsupported or unverified drawer side thickness.",
  "Szuflada nie mieści się w korpusie.":
    "The drawer does not fit in the carcass.",
  "Za mała głębokość na prowadnicę i rezerwę.":
    "Insufficient depth for the runner and reserve.",
  "Generator cabinet nie udostępnia jeszcze rzeczywistej płyty ":
    "The cabinet generator does not yet provide an actual panel ",
  "Brak rzeczywistych płyt skrzynki; otwory ruchome pozostają wymaganiem.":
    "No actual drawer-box panels; moving holes remain a requirement.",
  "Nieznane UV uniemożliwia obliczenie wejścia.":
    "Unknown UV prevents entry-point calculation.",
  "Obrót prostokątnego frezowania wymaga jawnego szablonu w docelowej orientacji.":
    "Rotating a rectangular milling operation requires an explicit template in the target orientation.",
  "Operacja v2 nie spełnia zamkniętego schematu.":
    "The v2 operation does not match the closed schema.",
  "Powtórzone ID operacji.": "Duplicate operation ID.",
  "Punkt wejścia sprzeczny z lokalnymi UV i powierzchnią.":
    "Entry point conflicts with local UV and face.",
  "Kierunek wiercenia sprzeczny z fizyczną powierzchnią.":
    "Drilling direction conflicts with the physical face.",
  "Sprzeczny typ i deklaracja przelotowości.":
    "Conflicting operation type and through-hole declaration.",
  "Wiercenie krawędziowe wymaga powierzchni krawędzi.":
    "Edge drilling requires an edge face.",
  "Głębokość przelotowa nie jest wymiarem przecięcia płyty.":
    "Through-hole depth does not match the board intersection dimension.",
  "Operacja nieprzelotowa przebija formatkę.":
    "A blind operation breaks through the panel.",
  "Niepełne albo przybliżone dane procesu. Rysunek nie jest zatwierdzony do wykonania.":
    "Incomplete or approximate process data. Drawing is not approved for manufacturing.",
  "Pozostaje mniej materiału niż wymaga podany warunek.":
    "Less material remains than the specified condition requires.",
  "Zbyt mała odległość operacji od krawędzi.":
    "Operation too close to an edge.",
  "Mój pierwszy korpus": "My first cabinet",
  "Obrócony korpus edytuj w widoku klasycznym.":
    "Edit rotated cabinets in the classic view.",
  "Ustaw obrót korpusu na 0° w edytorze klasycznym, aby edytować wnętrze od frontu.":
    "Set cabinet rotation to 0° in the classic editor to edit its interior from the front.",
  "Ten korpus ma wyposażenie montażowe. Indywidualne półki i przegrody nie są jeszcze połączone z jego wierceniami. Zachowaj go w edytorze klasycznym lub dodaj nowy korpus.":
    "This cabinet has mounting equipment. Individual shelves and dividers are not yet linked to its drilling. Keep it in the classic editor or add a new cabinet.",
  "Ten korpus ma fronty. Wnętrze zachowano; edycja pod frontami będzie dostępna w osobnym etapie. Nowe moduły dodawaj do otwartego korpusu.":
    "This cabinet has legacy fronts. Interior is preserved; editing below these fronts is not available here. Add new elements to an open cabinet.",
  "Nie znaleziono modułu.": "Element not found.",
  "Ten moduł podpiera kolejne elementy. Najpierw usuń moduły z jego przestrzeni, aby nie utracić układu.":
    "This element supports other elements. Remove elements in its child spaces first to preserve the layout.",
  "Nieprawidłowe ustawienia drzwi. Szczelina: 0–20 mm; liczba zawiasów: 2–6; wymiary muszą być dodatnie, materiał i tryb poprawne.":
    "Invalid door settings. Gap: 0–20 mm; hinges: 2–6; dimensions must be positive, material and mode valid.",
};
