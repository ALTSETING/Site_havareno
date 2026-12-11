# Havanero

Lokalny prototyp strony Havanero Cuban & Mexican BBQ bar. React, TypeScript i Vite. Interfejs jest w języku polskim.

## Uruchomienie

```bash
npm ci
npm run dev
```

Vite poda adres lokalny. Strona główna otwiera się pod `/`, dostawa pod `/dostawa`, a menu pod `/menu`. Dolna nawigacja i poziome gesty zachowują kolejność Dostawa, Start, Menu QR.

```bash
npm run typecheck
npm run build
npm run preview
```

## Sprawdzenie

```bash
npx playwright install chromium
npm test
```

Testy uruchamiają wersję produkcyjną lokalnie. Obejmują historię przeglądarki, bezpośrednie odnośniki, gesty, filtry menu, okna szczegółów, formularz, rozmiary 320–1280 px i automatyczną ocenę dostępności axe. `PLAYWRIGHT_CHANNEL=chrome` uruchamia je w zainstalowanym Chrome. `HAVANERO_SCREENSHOTS=1` zapisuje widoki 390 × 844 i pełne strony w `artifacts/screenshots/`.

## Materiały i dane

- `src/assets/` zawiera lokalne kadry z makiety i planszy zdjęć. Fasada pochodzi z miniatury zdjęcia oznaczonego jako oryginał. Zdjęcia potraw mają charakter poglądowy. Znak Havanero wyodrębniono z makiety, a hasło pod nim jest tekstem HTML.
- `reference/` zawiera obie dostarczone plansze i dodatkowy kadr fasady z makiety.
- `src/content.ts` przechowuje przykładowe pozycje, kategorie oraz adres i odnośnik do mapy z briefu. Po zatwierdzeniu przez restaurację można podmienić te dane i zdjęcia oraz skierować przycisk „Pełne menu” do właściwego źródła.
- Formularz dostawy po wysłaniu czyści wpisany tekst i pokazuje komunikat demonstracyjny. Adres nie jest przesyłany ani zapisywany. Po zatwierdzeniu operatora dostawy formularz można zastąpić bezpośrednim odnośnikiem do jego strony zamówień.

## Publikacja

GitHub Actions publikuje zawartość `dist/` po zmianach w `main`. Ścieżkę bazową podaje `actions/configure-pages`, a kompilacja tworzy osobne pliki wejściowe dla Menu QR i Dostawy, więc bezpośrednie odnośniki działają na statycznym hostingu.

Publiczne demo działa pod adresem [Havanero na GitHub Pages](https://altseting.github.io/Site_havareno/). Przed uruchomieniem strony restauracji podmień materiały na zatwierdzony znak i zdjęcia, zweryfikuj dane restauracji, menu i odnośnik do dostawy.

Po ustaleniu domeny zakoduj w QR adres HTTPS zakończony `/menu`. Zeskanuj wydruk na dwóch telefonach i sprawdź, czy obydwa otwierają menu bezpośrednio, również po odświeżeniu strony.
