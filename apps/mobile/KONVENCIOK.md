# Mobil – felépítés és kódolási szabályok

Ez a fájl leírja, hogyan épül fel az `apps/mobile`, és milyen szabályok szerint bővítjük. Új képernyő vagy új szinkronizált tábla előtt érdemes átfutni.

## Alapelv: offline-first

A képernyők **soha nem hívják közvetlenül a backendet** a szinkronizált adatokért (járművek, tankolások, később karbantartások). Mindig a helyi SQLite adatbázist olvassák és írják, a szerverrel a szinkron motor tartja a kapcsolatot:

```
képernyő ──> hook ──> db/repositories ──> SQLite
                              │
                              └─> outbox (a helyi változások sora)
                                        │
sync/syncEngine.ts ── push ──> POST /sync/push
                   └─ pull <── GET  /sync/pull
```

Közvetlen API-hívás csak a nem szinkronizált műveleteknél van: belépés, regisztráció, cég létrehozása, csatlakozás, tagok kezelése (`api/authApi.ts`, `api/companyApi.ts`).

## Mappaszerkezet

A szerkezet a korábbi (webshop) frontend mintáját követi.

```
src/
├── app/                         Expo Router útvonalak (a webshop pages/ mappájának megfelelője)
│   ├── _layout.tsx              gyökér: téma, AuthInitializer, SyncInitializer
│   ├── (auth)/                  login, register (csak kijelentkezve)
│   └── (app)/                   belépve: (tabs)/ alsó fülsáv, vehicle/[vehicleId], vehicle-form, fuel-log-form, add
├── components/
│   ├── atoms/                   legkisebb építőelemek: AppText, Button, Input, Card, Icon ...
│   ├── molecules/               atomokból összerakott elemek, témánként (fields/, vehicle/, fuelLog/ ... common/)
│   ├── organisms/               nagyobb, önálló blokkok, témánként (company/, sync/ ... common/: ScreenContainer)
│   └── forms/                   react-hook-form űrlapok: fields/ (Form* mezők) + <Téma>Forms/ almappák
├── api/                         apiClient.ts (fetch, token, frissítés) + <téma>Api.ts
├── db/                          database.ts, migrations.ts, repositories/<x>Repository.ts
├── sync/                        syncEngine.ts (push + pull kör)
├── store/                       zustand store-ok: use<X>Store.ts
├── hooks/                       képernyő-logika témánként: <téma>/use<X>.ts (common/: useTheme, useFormSubmit)
├── schemas/                     zod sémák témánként: <téma>/<X>Schema.ts (common/: schemaUtils)
├── types/                       TypeScript típusok: <x>.types.ts
├── constants/                   állandók, téma, paletta, validációs korlátok és üzenetkulcsok
├── i18n/                        i18n.ts (i18next beállítás, nyelvváltás) + locales/hu.ts, en.ts
└── utils/                       segédfüggvények; providers/: láthatatlan komponensek, storage/: tárolás
```

## Elnevezések

| Mi                    | Szabály                                                  | Példa                                    |
| --------------------- | -------------------------------------------------------- | ---------------------------------------- |
| Komponens fájl        | PascalCase, a komponens nevével egyezik                  | `VehicleCard.tsx`, `JoinCompanyForm.tsx` |
| Útvonal fájl (`app/`) | kisbetű / kebab-case, az Expo Router szerint             | `vehicle-form.tsx`, `[vehicleId].tsx`    |
| Hook                  | `use` + PascalCase                                       | `useVehicleForm.ts`, `useLocalQuery.ts`  |
| Store                 | `use<X>Store.ts`                                         | `useAuthStore.ts`, `useSyncStore.ts`     |
| Repository            | `<x>Repository.ts`, camelCase                            | `vehicleRepository.ts`                   |
| API modul             | `<x>Api.ts`, egy objektumot exportál                     | `syncApi.push(...)`                      |
| Zod séma              | `<X>Schema.ts`                                           | `VehicleSchema.ts`, `UserLoginSchema.ts` |
| Típusfájl             | `<x>.types.ts`                                           | `vehicle.types.ts`                       |
| Állandó               | SCREAMING_SNAKE_CASE                                     | `VIN_LENGTH`, `API_BASE_URL`             |
| SQLite tábla, oszlop  | tábla snake_case, oszlop camelCase (a backend mezőnevei) | `vehicle.currentMileage`, `sync_state`   |

## Szabályok

1. **Az útvonal fájl vékony.** Az `app/` alatti fájl csak összerakja a képernyőt (fejléc, `ScreenContainer`, egy-két komponens). A logika a `hooks/<téma>/use<X>.ts`-be kerül.
2. **Atomic design.** Az atom nem importál molekulát, a molekula nem importál organizmust. Az űrlapmezők (`FormInput`, `FormSwitch`, `FormChoiceChips`, `FormDateInput`) a `forms/fields/` alatt vannak, a konkrét űrlapok témánként almappában (`forms/VehicleForms/VehicleForm.tsx`).
3. **Nincs gyűjtőfájl (`index.ts`).** Minden import a konkrét fájlra mutat, az `@/` alias-szal: `import {Button} from '@/components/atoms/Button'`. Egy mappán belül relatív import is jó (`./apiClient`).
4. **Nevesített export**, kivéve az `app/` útvonalakat, ahol az Expo Router `export default`-ot vár.
5. **Szinkronizált adat csak repositoryn keresztül.** A képernyő a `useLocalQuery`-vel olvas, és a repository függvényeivel ír. A repository minden írása egy tranzakcióban frissíti a táblát **és** az outboxot, majd `notifyLocalChange()`-dzsel jelez a szinkron motornak.
6. **Az azonosítót a telefon generálja** (`randomUUID` az `expo-crypto`-ból), így offline létrehozott sor is végleges azonosítót kap.
7. **Soft delete.** A szinkronizált táblákból nem törlünk fizikailag; a `deletedAt` kitöltése a törlés, a listák `deletedAt IS NULL` feltétellel olvasnak.
8. **Űrlap = zod séma + react-hook-form.** A korlátok a `constants/validation.constants.ts`-ben, a hibaüzenetek a `constants/validationMessages.ts`-ben vannak, és egyeznek a backend korlátaival.
9. **Színek csak a témából.** Komponensben nincs beégetett szín: `useTheme()` és a `constants/theme.ts` (emerald = elsődleges, sky = másodlagos, slate = semleges). Világos és sötét témában is ellenőrizni kell.
10. **Nincs beégetett felületi szöveg.** Minden felirat, gomb, üzenet a `src/i18n/locales/hu.ts`-ben van (alapnyelv), angolul az `en.ts`-ben, és a kód a kulcsával hivatkozik rá: komponensben és hookban `const {t} = useTranslation()` → `t('vehicle.delete')`, React-en kívül `i18n.t(...)` (`@/i18n/i18n`). Kódtábla felirata a kódból: ``t(`fuelType.${vehicle.fuelType}`)``. A zod séma üzenete is kulcs (`constants/validationMessages.ts`), a szerver hibája hibakód (`errors.<KÓD>`, `utils/errorMessage.ts`). Új szöveg = új kulcs mindkét fájlban; ha az `en.ts`-ből hiányzik, a `typecheck` jelez. Szám és dátum csak a `utils/formatters.ts`-en át (a nyelv szerinti formátum miatt). Kommentek magyarul, ékezet nélkül, és arról szólnak, _miért_ van valami így.
11. **Natív csomag** csak `npx expo install <csomag>`-gal kerülhet be (az SDK-hoz illő verziót választja). Natív csomag után új dev client build kell (`npx eas-cli@latest build --profile development --platform android`); sima JS-változásnál nem.
12. **Megerősítés saját ablakkal.** Törlés, kilépés vagy mentetlen űrlap elhagyása előtt a `confirmAction(cím, üzenet, gomb)` (`utils/confirm.ts`) kérdez, ami a `ConfirmDialog`-ot nyitja (`components/organisms/common/ConfirmDialog.tsx` + `store/useConfirmStore.ts`, a gyökér `_layout`-ban egyszer kirajzolva). `Alert.alert` csak a `showError`-ban marad. Módosított űrlapnál a hook `usePreventRemove`-val kér megerősítést (a `hooks/vehicle/useVehicleForm.ts` a minta).
13. **Formázás és importsorrend:** a Prettier és az ESLint dönt. Commit előtt a gyökérből `npm run lint`, `npm run typecheck`, `npm run format:check`.
14. **Dátum az űrlapon** mindig a `FormDateInput` (a `DateField` natív választót nyit Androidon és iOS-en, weben `<input type="date">`). Az érték `ÉÉÉÉ-HH-NN` szöveg, a `fromDateInput` és a `toDateInput` alakítja át (`utils/formatters.ts`), a megjelenítés a `formatDate`.
15. **Szerkesztés-jogosultság** a felületen csak a `utils/permissions.ts`-ből (`canEditVehicle`, `canEditEntry`). Ez a backend `vehicle-access.policy.ts` szabályait tükrözi, és csak azt dönti el, mutassunk-e gombot; a végső döntés a szerveré.
16. **Legfeljebb 10 fájl egy mappában.** Ha egy mappában 10 fájl lesz, témánként almappákra bontjuk (a fenti témanevekkel). A témához kötött mappák (`hooks/`, `components/molecules/`, `components/organisms/`, `schemas/`) eleve témánként vannak, új téma = új almappa. Áthelyezésnél az importok az `@/` alias miatt egy keresés-csere paranccsal frissíthetők, utána az `apps/mobile`-ban `npm run lint -- --fix` rendezi az importsorrendet.

## Új képernyő hozzáadása

1. Útvonal fájl az `app/(app)/` alá (fül esetén az `app/(app)/(tabs)/` alá, és a `(tabs)/_layout.tsx`-ben egy új `Tabs.Screen`).
2. A logika egy új `hooks/<téma>/use<X>.ts`-be (új témánál új almappa).
3. A felület meglevő atomokból és molekulákból; ha új elem kell, az a megfelelő `components/` szint témamappájába kerül.
4. A képernyő kerete mindig a `ScreenContainer`. Fejléc nélküli képernyőn (a füleken) a `title` propot kell megadni: ilyenkor a keret maga hagy helyet az állapotsornak (`useSafeAreaInsets().top`), a görgethető részen kívül, hogy görgetéskor se csússzon a tartalom az óra és az értesítések alá. Fejléces (stack) képernyőn a fejléc foglalja el ezt a helyet, ott nem kell `title`.

## Új bejegyzésfajta (szerviz, biztosítás ...)

A jármű adatlapján a bejegyzések szűrője és a középső + fül „Új bejegyzés” ablaka ugyanabból a listából épül.

1. `constants/EntryTypes.ts`: új érték az `EntryType`-ba, az `ENTRY_TYPES`-ba és az `ENTRY_TYPE_LABELS`, `ENTRY_TYPE_ICONS` táblákba; ha még nem kész, az `ENTRY_TYPES_SOON`-ba is.
2. `app/(app)/add.tsx`: egy új `EntryOption` sor, ami az űrlap útvonalát nyitja (a jármű kiválasztását a `useAddEntry` végzi).
3. `app/(app)/vehicle/[vehicleId].tsx`: a szűrő új ágában a bejegyzések panelje (a `components/organisms/fuelLog/FuelLogPanel.tsx` a minta).
4. Az űrlap útvonala (`<x>-form.tsx`) modalként az `app/(app)/_layout.tsx`-ben.

## Új szinkronizált tábla (minta: a `fuel_log` tábla)

A backend oldali párja a backend `KONVENCIOK.md` „Új szinkronizált tábla” része.

1. `types/<x>.types.ts`: a képernyők típusa és a beviteli típus (`FuelLog`, `FuelLogInput`).
2. `db/migrations.ts`: **új elem a tömb végére** (`CREATE TABLE fuel_log ...`, ugyanazokkal a szinkron mezőkkel: `clientUpdatedAt`, `version`, `deletedAt`). A már kiadott migrációkat nem módosítjuk.
3. `db/repositories/<x>Repository.ts`: list/get/create/update/delete (outboxszal), valamint `apply<X>FromServer`, `mark<X>Synced` és `clearSynced<X>` (a `vehicleRepository.ts` és a `fuelLogRepository.ts` a minta).
4. `types/sync.types.ts`: a `SyncEntity` új értéke (`'FuelLog'`) és a push `data` típusa.
5. `sync/syncEngine.ts`: új sor az `APPLY_SERVER_ROW` és a `MARK_SYNCED` táblában, és az `ENTITY_ORDER`-be a szülő (`Vehicle`) **után**. A `pullChanges`-ben a `since === 0` ágba kerüljön a `clearSynced<X>` hívása is: teljes letöltéskor a szinkronizált helyi sorok eldobódnak, így nem maradnak meg azok, amiket a felhasználó már nem lát (pl. cégből kilépés után).
6. `schemas/<téma>/<X>Schema.ts`, `hooks/<téma>/use<X>Form.ts`, `components/forms/<X>Forms/<X>Form.tsx`, a lista elemei (`molecules/<téma>/`, `organisms/<téma>/`), és az útvonal(ak).
7. Teszt: offline létrehozás → online szinkron → a backend adatbázisában is megjelenik (lásd az utmutató 18. lépését).
