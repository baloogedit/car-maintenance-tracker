# Backend – felépítés és kódolási szabályok

Ez a fájl leírja, hogyan épül fel az `apps/backend`, és milyen szabályok szerint bővítjük. Új funkció hozzáadása előtt érdemes átfutni.

## Mappaszerkezet

A szerkezet a korábbi (webshop) alkalmazás mintáját követi, hogy a kettő között könnyű legyen mozogni.

```
src/
├── main.ts                      indítás (csak a shared/bootstrap függvényeit hívja)
├── app.module.ts                a modulfa gyökere: itt veszünk fel minden feature modult
├── auth/                        belépés: dto/input, dto/output, mapper/, token/
├── company/                     cégek: létrehozás, csatlakozás kóddal; membership/: kilépés, tagok kezelése
├── fuel-log/                    tankolások: dto/input, dto/output, mapper/ (a /vehicles/:vehicleId/fuel-logs alatt)
├── health/                      GET /health
├── vehicle/                     járművek: dto/input, dto/output, mapper/, deletion/
├── sync/                        offline szinkron: push/, pull/, handlers/ (táblánként egy handler), cleanup/ (napi takarítás)
└── shared/                      több feature által használt elemek
    ├── shared.module.ts         globális modul: DbModule + AccessModule
    ├── bootstrap/               globális beállítások (main.ts és e2e tesztek közösen)
    ├── config/                  .env ellenőrzés és típusos beállítások (registerAs)
    ├── constants/               témánként egy *.constants.ts
    ├── decorators/
    ├── enums/
    ├── filters/
    ├── guards/                  jwt.guard (globális), roles.guard (@Roles), vehicle-access.guard
    ├── interfaces/
    ├── modules/
    │   ├── access/              AccessService (jogosultság-ellenőrzés)
    │   └── db/                  PrismaService
    ├── policies/                tiszta szabályok adatbázis nélkül: jogosultság, szinkron, tankolható üzemanyag
    └── utils/
test/
├── utils/                       közös e2e segédek (alkalmazás indítása, belépés, seed felhasználók)
└── <feature>.e2e-spec.ts        funkciónként egy e2e fájl
```

### Egy feature modul felépítése

Minden üzleti funkció (pl. `vehicle`, `fuel-log`, `sync`, később `maintenance`) saját, **egyes számú** mappát kap, mindig ugyanazzal a szerkezettel:

```
<feature>/
├── dto/
│   ├── input/                   a kérés törzse / query: create-<x>.dto.ts, update-<x>.dto.ts, <x>-list-query.dto.ts
│   └── output/                  a válasz: <x>-response.dto.ts (osztály @ApiProperty-vel, a Swagger miatt)
├── mapper/<feature>.mapper.ts   Prisma rekord -> output DTO (to<X>Response)
├── <al-feladat>/                ha a feature-nek mellék-service-e van: token/token.service.ts, deletion/...
├── <feature>.controller.ts      csak útvonalak és paraméterek, logika nincs benne
├── <feature>.service.ts         az üzleti logika
├── <feature>.module.ts
└── *.spec.ts                    egységteszt a tesztelt fájl mellett
```

Csak azokat az almappákat kell létrehozni, amelyekre ténylegesen szükség van. Ha egy feature később szerepkörönként külön végpontokat kap (mint a webshopban a `user/` és `vendor/`), azok a feature alatti almappába kerülnek saját modullal: `fuel-log/company/fuel-log-company.controller.ts`.

## Elnevezések

| Mi                | Szabály                                                                                                                                                                                            | Példa                                                              |
| ----------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| Fájlnév           | kebab-case + szerep utótag                                                                                                                                                                         | `vehicle-access.guard.ts`, `create-vehicle.dto.ts`                 |
| Utótagok          | `.module`, `.controller`, `.service`, `.dto`, `.guard`, `.decorator`, `.filter`, `.enum`, `.interface`, `.constants`, `.util`, `.policy`, `.mapper`, `.config`, `.validator`, `.spec`, `.e2e-spec` |                                                                    |
| Osztály           | PascalCase + szerep                                                                                                                                                                                | `VehicleDeletionService`, `CreateVehicleDto`, `VehicleResponseDto` |
| Interfész, típus  | PascalCase, `I` előtag nélkül                                                                                                                                                                      | `JwtPayload`, `AuthenticatedRequest`                               |
| Enum              | PascalCase név, NAGYBETŰS értékek, az érték megegyezik a névvel                                                                                                                                    | `FuelType.DIESEL = 'DIESEL'`                                       |
| Állandó           | SCREAMING_SNAKE_CASE                                                                                                                                                                               | `NOT_DELETED`, `VIN_LENGTH`                                        |
| Függvény, változó | camelCase                                                                                                                                                                                          | `parseDuration`, `toVehicleResponse`                               |
| Mappa             | kebab-case, egyes szám a feature-nél (az URL marad többes: `/vehicles`)                                                                                                                            | `vehicle/`, `fuel-log/`                                            |

## Szabályok

1. **Egy fájl, egy felelősség.** Egy fájlban egy osztály, egy DTO, egy enum vagy egy összetartozó függvénycsoport legyen.
2. **Nincs gyűjtőfájl (`index.ts`).** Minden import a konkrét fájlra mutat: `import {CurrentUser} from '../shared/decorators/current-user.decorator'`. Így mindig látszik, honnan jön valami.
3. **Input és output DTO külön.** A kérés DTO-ja validál (`class-validator`), a válasz DTO-ja csak leír (`@ApiProperty`). A service output DTO-t ad vissza, Prisma rekordot soha: az átalakítás a `mapper/` dolga.
4. **A controller vékony.** Csak az útvonalat, a guardokat és a paramétereket kezeli, minden mást a service-nek ad tovább. Szerepkörhöz kötött útvonalon `@Roles(UserRole.…)`.
5. **A jogosultsági szabály tiszta függvény** a `shared/policies/` mappában, adatbázis-hívás nélkül. A service csak alkalmazza és hibát dob. Így a szabály adatbázis nélkül egységtesztelhető.
6. **Mágikus számok helyett állandó.** A korlátokat (`VIN_LENGTH`, `PASSWORD_MIN_LENGTH`) a `shared/constants/<téma>.constants.ts` tartalmazza, a DTO és a Swagger is ezt használja.
7. **Beállítás csak a `shared/config/` mappán keresztül.** A service-ek nem olvasnak `process.env`-et, hanem a típusos beállítást injektálják (`@Inject(authConfig.KEY)`).
8. **Soft delete.** A szinkronizált táblákból nem törlünk fizikailag. A lekérdezésekben mindig szerepel a `NOT_DELETED` feltétel, a törlés pedig `deletedAt` kitöltése.
9. **Hibák:** `throw new AppException(ErrorCode.X)` (`shared/errors/`). A válasz mindig `{statusCode, code, message}`; a kliens a `code` alapján írja ki a saját nyelvén a hibát, a `message` csak fejlesztői segítség. Új hiba = új kód az `ErrorCode` enumban és egy sor az `APP_ERRORS` táblában (státusz + üzenet), a mobilon pedig egy `errors.<KÓD>` szöveg a `hu.ts`-ben és az `en.ts`-ben. Kódot átnevezni nem szabad, mert a régi app verzió még a régit várja.
   - nem látható erőforrás → `404`
   - látható, de nem szerkeszthető → `403`
   - rossz bemenet → `400` `VALIDATION_FAILED` (ValidationPipe, a `fields` listában a hibás mezők és a megsértett szabályok)
   - ütközés → `409`
10. **Típusos importok a dekorált paramétereknél.** Ha egy interfész vagy Prisma típus dekorált paraméterben szerepel, `import type`-pal importáljuk, különben a TypeScript `isolatedModules` módban hibát jelez.
11. **Kommentek** magyarul, ékezet nélkül, és arról szólnak, _miért_ van valami így, nem arról, hogy mit csinál a kód.
12. **Formázás és importsorrend:** a Prettier és az ESLint (`simple-import-sort`) dönt. Mentés előtt `npm run lint` és `npm run format`.
13. **Egy szabály, két belépési pont.** Amit a REST végpont és a szinkron is ellenőriz (pl. mit lehet tankolni egy járműbe), az egyetlen tiszta függvény a `shared/policies/` alatt (`fuel-log.policy.ts`), és a service meg a szinkron handler is azt hívja. Így a két út nem térhet el egymástól.
14. **Időzített feladat** a `@nestjs/schedule` `@Cron` dekorátorával, a feature saját service-ében (minta: `sync/cleanup/sync-cleanup.service.ts`). A munkát egy külön, paraméterezhető metódus végzi (`run(now)`), a `@Cron` metódus csak ezt hívja, így az e2e teszt hajnali 3 nélkül is meg tudja hívni.

## Új funkció hozzáadása (minta: a `fuel-log/` modul)

1. Hozd létre a `src/fuel-log/` mappát a fenti szerkezettel: `dto/input/`, `dto/output/`, `mapper/`, `fuel-log.controller.ts`, `fuel-log.service.ts`, `fuel-log.module.ts`.
2. A korlátokat tedd a `shared/constants/fuel-log.constants.ts`-be.
3. A jármű alá tartozó útvonalakon használd a `VehicleAccessGuard`-ot és a `@CurrentVehicle()` dekorátort (`/vehicles/:vehicleId/fuel-logs`).
4. A szerkesztésnél hívd az `AccessService.assertCanEditEntry`-t.
5. Ha az új tábla járműhöz kötött, vedd fel a `VehicleDeletionService` tranzakciójába is.
6. Vedd fel a modult az `app.module.ts` `imports` listájába.
7. Írj egy `test/fuel-logs.e2e-spec.ts` fájlt a `test/utils` segédeivel.

## Új szinkronizált tábla (minta: a `FuelLog` handler a `/sync`-ben)

A táblafüggő szinkron kód a `sync/handlers/<x>/<x>-sync.handler.ts` fájlba kerül (utótag: `.handler`), a handlereket a `sync/handlers/sync-handler.registry.ts` gyűjti össze (utótag: `.registry`).

1. `shared/enums/sync-entity.enum.ts`: új érték (`FuelLog = 'FuelLog'`), és vedd fel a `SYNC_ENTITY_ORDER`-be a szülője után.
2. `sync/dto/input/<x>-sync-data.dto.ts`: a push `data` mezőjének DTO-ja.
3. `sync/mapper/<x>-sync.mapper.ts` és `sync/handlers/<x>/`: a sor interfésze és a `SyncEntityHandler` megvalósítása (a `VehicleSyncHandler` a minta). A `checkInsert` adjon `DEFERRED`-et, ha a szülő még nincs a szerveren, és `REJECTED_STALE`-t, ha a szülő törölt.
4. `SyncHandlerRegistry`: injektáld és vedd fel a listába; `SyncChangesDto`: új mező; `sync.module.ts`: új provider.
5. A pull lekérdezés a szülő járművön keresztül szűrjön (`JOIN Vehicle v ... AND ${visibleVehiclesSql(user)}`).
6. `sync/cleanup/sync-cleanup.service.ts`: a `purgeTombstones` a régi tombstone-okat táblánként, a gyereket a szülő előtt törli, és a törölt sorok `version`-jéből állítja a `purgedVersion`-t. Az új táblát itt is fel kell venni (a szülő jármű előtt).
