# Backend (NestJS)

REST API az autó karbantartás-követőhöz: belépés, cégek, járművek, tankolások és az offline szinkron (`/api/v1`, Swagger: `/api/docs`).

- Telepítés, `.env`, adatbázis, végpontok és tesztek: a gyökér [`README.md`](../../README.md).
- Felépítés és kódolási szabályok: [`KONVENCIOK.md`](KONVENCIOK.md).

Gyakori parancsok ebben a mappában:

| Parancs                              | Mit csinál                                             |
| ------------------------------------ | ------------------------------------------------------ |
| `npm run start:dev`                  | a backend indítása watch módban                        |
| `npm test`                           | egységtesztek (Node 24.9+)                             |
| `npm run test:e2e`                   | e2e tesztek a valódi adatbázison (előtte a két seed)   |
| `npm run lint` / `npm run typecheck` | ESLint / TypeScript ellenőrzés                         |
| `npx prisma migrate deploy`          | a migrációk alkalmazása                                |
| `npx prisma generate`                | a Prisma kliens újragenerálása (`npm install` után is) |
| `npm run seed` / `npm run seed:2`    | tesztadatok (a `seed` mindent töröl, a `seed:2` nem)   |
| `npx prisma studio`                  | az adatbázis böngészése és szerkesztése                |

Háttérfeladat: a `sync/cleanup/` naponta hajnali 3-kor törli a 30 napnál régebbi `SyncMutation` sorokat és a 90 napnál régebbi tombstone-okat (részletek a gyökér [`README.md`](../../README.md) „Szinkron takarítás” bekezdésében). A webes futtatáshoz a CORS a `.env` `CORS_ORIGINS` sorával állítható.
