import {INestApplication} from '@nestjs/common';
import {randomUUID} from 'crypto';
import request from 'supertest';
import {App} from 'supertest/types';

import {SYNC_STATE_PURGED_VERSION} from '../src/shared/constants/sync.constants';
import {PrismaService} from '../src/shared/modules/db/prisma.service';
import {SyncCleanupService} from '../src/sync/cleanup/sync-cleanup.service';
import {API, bearer, register} from './utils/auth.helper';
import {createTestApp, deleteTestUser} from './utils/create-test-app';
import {ErrorBody, FuelLogBody, PullBody, SessionBody, VehicleBody} from './utils/response-types';
import {uniqueTestEmail} from './utils/test-users';

// A takaritast nem varjuk meg hajnali 3-ig: a teszt a sajat sorait "oregiti" meg
// (updated_at, createdAt), es kozvetlenul hivja a service-t.
describe('Sync cleanup (e2e)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  let session: SessionBody;
  const email = uniqueTestEmail('cleanup');

  beforeAll(async () => {
    ({app, prisma} = await createTestApp());
    session = await register(app, email);
  });

  afterAll(async () => {
    await deleteTestUser(prisma, email);
    await app.close();
  });

  async function createVehicleWithFuelLog(): Promise<{vehicleId: string; fuelLogId: string}> {
    const auth = bearer(session.accessToken);
    const vehicle = await request(app.getHttpServer())
      .post(`${API}/vehicles`)
      .set(auth)
      .send({make: 'Dacia', model: 'Logan', year: 2015, currentMileage: 1000, fuelType: 'GASOLINE'})
      .expect(201);
    const vehicleId = (vehicle.body as VehicleBody).id;
    const fuelLog = await request(app.getHttpServer())
      .post(`${API}/vehicles/${vehicleId}/fuel-logs`)
      .set(auth)
      .send({date: new Date(), mileage: 1100, quantity: 40, cost: 300, fuelType: 'GASOLINE'})
      .expect(201);
    return {vehicleId, fuelLogId: (fuelLog.body as FuelLogBody).id};
  }

  it('a 90 napnal regebbi tombstone-ok es a 30 napnal regebbi SyncMutation sorok torlodnek', async () => {
    const auth = bearer(session.accessToken);
    const old = await createVehicleWithFuelLog();
    const fresh = await createVehicleWithFuelLog();
    // a telefon kurzora a torles elott: a torlest meg nem latta
    const before = await request(app.getHttpServer())
      .get(`${API}/sync/pull`)
      .set(auth)
      .query({since: 0})
      .expect(200);
    const cursor = (before.body as PullBody).cursor;

    for (const id of [old.vehicleId, fresh.vehicleId]) {
      await request(app.getHttpServer()).delete(`${API}/vehicles/${id}`).set(auth).expect(204);
    }
    // a regi jarmu 91 napja torolt, a friss most
    await prisma.$executeRaw`
      UPDATE [dbo].[Vehicle] SET updated_at = DATEADD(day, -91, SYSUTCDATETIME())
      WHERE id = ${old.vehicleId}`;

    const oldMutation = randomUUID();
    const freshMutation = randomUUID();
    for (const [mutationId, days] of [
      [oldMutation, 31],
      [freshMutation, 1],
    ] as const) {
      await prisma.syncMutation.create({
        data: {
          mutationId,
          userId: session.user.id,
          entity: 'Vehicle',
          entityId: old.vehicleId,
          result: '{}',
          createdAt: new Date(Date.now() - days * 24 * 60 * 60 * 1000),
        },
      });
    }

    const previous = await prisma.syncState.findUnique({where: {key: SYNC_STATE_PURGED_VERSION}});
    try {
      const result = await app.get(SyncCleanupService).run(new Date());
      expect(result.tombstones).toBeGreaterThanOrEqual(2); // a regi jarmu es a tankolasa
      expect(result.purgedVersion).not.toBeNull();

      // a regi jarmu es a tankolasa fizikailag is eltunt, a friss tombstone megmaradt
      expect(await prisma.vehicle.findUnique({where: {id: old.vehicleId}})).toBeNull();
      expect(await prisma.fuelLog.findUnique({where: {id: old.fuelLogId}})).toBeNull();
      expect(await prisma.vehicle.findUnique({where: {id: fresh.vehicleId}})).not.toBeNull();
      expect(await prisma.fuelLog.findUnique({where: {id: fresh.fuelLogId}})).not.toBeNull();

      // csak a 30 napnal regebbi SyncMutation torlodott
      expect(await prisma.syncMutation.findUnique({where: {mutationId: oldMutation}})).toBeNull();
      expect(
        await prisma.syncMutation.findUnique({where: {mutationId: freshMutation}}),
      ).not.toBeNull();

      // a takaritas elotti kurzorral 410, since=0-rol mehet a teljes ujraszinkron
      const gone = await request(app.getHttpServer())
        .get(`${API}/sync/pull`)
        .set(auth)
        .query({since: cursor})
        .expect(410);
      expect((gone.body as ErrorBody).code).toBe('SYNC_RESET_REQUIRED');
      await request(app.getHttpServer())
        .get(`${API}/sync/pull`)
        .set(auth)
        .query({since: 0})
        .expect(200);
    } finally {
      // a tobbi e2e teszt kurzora ne valjon ervenytelenne
      if (previous) {
        await prisma.syncState.update({
          where: {key: SYNC_STATE_PURGED_VERSION},
          data: {value: previous.value},
        });
      } else {
        await prisma.syncState.deleteMany({where: {key: SYNC_STATE_PURGED_VERSION}});
      }
    }
  });

  it('ha nincs mit torolni, a purgedVersion nem valtozik', async () => {
    const previous = await prisma.syncState.findUnique({where: {key: SYNC_STATE_PURGED_VERSION}});
    const result = await app.get(SyncCleanupService).run(new Date());
    expect(result.tombstones).toBe(0);
    expect(result.purgedVersion).toBe(previous?.value ?? null);
  });
});
