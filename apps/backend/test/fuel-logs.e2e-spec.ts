import {INestApplication} from '@nestjs/common';
import {randomUUID} from 'crypto';
import request from 'supertest';
import {App} from 'supertest/types';

import {PrismaService} from '../src/shared/modules/db/prisma.service';
import {API, bearer, login, register} from './utils/auth.helper';
import {createTestApp, deleteTestUser} from './utils/create-test-app';
import {FuelLogBody, PullBody, PushBody, VehicleBody} from './utils/response-types';
import {SEED_USERS, uniqueTestEmail} from './utils/test-users';

const DEVICE = 'e2e-tankolas';

function fuelLogData(overrides: Record<string, unknown> = {}) {
  return {
    date: new Date('2026-12-01T08:00:00Z'),
    mileage: 120500,
    quantity: 40.5,
    cost: 145.8,
    fuelType: 'LPG',
    fullTank: true,
    ...overrides,
  };
}

describe('Fuel logs (e2e)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  let accessToken: string;
  let lpgVehicleId: string;
  const email = uniqueTestEmail('fuel');
  // a cegtag altal a seed jarmuvon letrehozott sorok (a vegen fizikailag toroljuk)
  const memberLogIds: string[] = [];

  beforeAll(async () => {
    ({app, prisma} = await createTestApp());
    ({accessToken} = await register(app, email));
    const created = await request(app.getHttpServer())
      .post(`${API}/vehicles`)
      .set(bearer(accessToken))
      .send({make: 'Dacia', model: 'Logan', year: 2015, currentMileage: 120000, fuelType: 'LPG'})
      .expect(201);
    lpgVehicleId = (created.body as VehicleBody).id;
  });

  afterAll(async () => {
    await prisma.fuelLog.deleteMany({where: {id: {in: memberLogIds}}});
    // a jarmu torlese a tankolasait is viszi (ON DELETE CASCADE)
    await deleteTestUser(prisma, email);
    await app.close();
  });

  const logsUrl = (vehicleId: string) => `${API}/vehicles/${vehicleId}/fuel-logs`;

  // ---------- REST ----------

  it('CRUD: LPG-s autoba LPG es benzin, a lista datum szerint csokkeno, soft delete', async () => {
    const auth = bearer(accessToken);
    const server = app.getHttpServer();

    const lpg = await request(server)
      .post(logsUrl(lpgVehicleId))
      .set(auth)
      .send(fuelLogData())
      .expect(201);
    const lpgLog = lpg.body as FuelLogBody;
    expect(lpgLog).toMatchObject({fuelType: 'LPG', unit: 'LITER', quantity: 40.5, cost: 145.8});

    const gasoline = await request(server)
      .post(logsUrl(lpgVehicleId))
      .set(auth)
      .send(fuelLogData({fuelType: 'GASOLINE', date: new Date('2026-12-03T08:00:00Z')}))
      .expect(201);
    const gasolineLog = gasoline.body as FuelLogBody;

    const list = await request(server).get(logsUrl(lpgVehicleId)).set(auth).expect(200);
    expect((list.body as FuelLogBody[]).map((l) => l.id)).toEqual([gasolineLog.id, lpgLog.id]);

    const patched = await request(server)
      .patch(`${logsUrl(lpgVehicleId)}/${lpgLog.id}`)
      .set(auth)
      .send({cost: 150, createdByUserId: 'nem-modosithato'})
      .expect(200);
    expect(patched.body as FuelLogBody).toMatchObject({cost: 150, quantity: 40.5});
    expect((patched.body as FuelLogBody).createdByUserId).toBe(lpgLog.createdByUserId);

    await request(server)
      .delete(`${logsUrl(lpgVehicleId)}/${lpgLog.id}`)
      .set(auth)
      .expect(204);
    await request(server)
      .get(`${logsUrl(lpgVehicleId)}/${lpgLog.id}`)
      .set(auth)
      .expect(404);
    const row = await prisma.fuelLog.findUnique({where: {id: lpgLog.id}});
    expect(row?.deletedAt).not.toBeNull();
  });

  it('a jarmuhoz nem illo uzemanyag, hibas mennyiseg -> 400', async () => {
    const auth = bearer(accessToken);
    const server = app.getHttpServer();
    await request(server)
      .post(logsUrl(lpgVehicleId))
      .set(auth)
      .send(fuelLogData({fuelType: 'DIESEL'}))
      .expect(400);
    await request(server)
      .post(logsUrl(lpgVehicleId))
      .set(auth)
      .send(fuelLogData({fuelType: 'HYBRID'}))
      .expect(400);
    await request(server)
      .post(logsUrl(lpgVehicleId))
      .set(auth)
      .send(fuelLogData({quantity: 0}))
      .expect(400);
    await request(server)
      .post(logsUrl(lpgVehicleId))
      .set(auth)
      .send(fuelLogData({cost: 10.123}))
      .expect(400);
  });

  it('elektromos autonal a mertekegyseg kWh', async () => {
    const auth = bearer(accessToken);
    const server = app.getHttpServer();
    const ev = await request(server)
      .post(`${API}/vehicles`)
      .set(auth)
      .send({
        make: 'Dacia',
        model: 'Spring',
        year: 2022,
        currentMileage: 30000,
        fuelType: 'ELECTRIC',
      })
      .expect(201);
    const created = await request(server)
      .post(logsUrl((ev.body as VehicleBody).id))
      .set(auth)
      .send(fuelLogData({fuelType: 'ELECTRIC', quantity: 25}))
      .expect(201);
    expect((created.body as FuelLogBody).unit).toBe('KWH');
  });

  it('sima hibridbe aram nem tankolhato, plug-in hibridbe igen', async () => {
    const auth = bearer(accessToken);
    const server = app.getHttpServer();
    const createVehicle = async (fuelType: string) => {
      const res = await request(server)
        .post(`${API}/vehicles`)
        .set(auth)
        .send({make: 'Toyota', model: 'RAV4', year: 2021, currentMileage: 50000, fuelType})
        .expect(201);
      return (res.body as VehicleBody).id;
    };
    const hybridId = await createVehicle('HYBRID');
    const pluginId = await createVehicle('PLUGIN_HYBRID');

    await request(server)
      .post(logsUrl(hybridId))
      .set(auth)
      .send(fuelLogData({fuelType: 'ELECTRIC', quantity: 10}))
      .expect(400);
    const charged = await request(server)
      .post(logsUrl(pluginId))
      .set(auth)
      .send(fuelLogData({fuelType: 'ELECTRIC', quantity: 10}))
      .expect(201);
    expect((charged.body as FuelLogBody).unit).toBe('KWH');
  });

  it('idegen jarmu tankolasai -> 404; masik jarmu tankolasa a sajat jarmu alatt -> 404', async () => {
    const auth = bearer(accessToken);
    const foreignLog = await prisma.fuelLog.findFirstOrThrow({
      where: {vehicle: {owner: {email: SEED_USERS.otherPrivate}}, deletedAt: null},
    });
    await request(app.getHttpServer()).get(logsUrl(foreignLog.vehicleId)).set(auth).expect(404);
    await request(app.getHttpServer())
      .get(`${logsUrl(lpgVehicleId)}/${foreignLog.id}`)
      .set(auth)
      .expect(404);
  });

  it('cegtag rogzithet a ceg jarmuvere, de mas bejegyzeset nem modosithatja; az admin igen', async () => {
    const member = await login(app, SEED_USERS.companyMember);
    const admin = await login(app, SEED_USERS.companyAdmin);
    const adminLog = await prisma.fuelLog.findFirstOrThrow({
      where: {
        deletedAt: null,
        createdBy: {email: SEED_USERS.companyAdmin},
        vehicle: {companyId: {not: null}, deletedAt: null},
      },
      include: {vehicle: true},
    });
    const server = app.getHttpServer();
    const url = logsUrl(adminLog.vehicleId);
    const fuelType = adminLog.fuelType;

    const created = await request(server)
      .post(url)
      .set(bearer(member.accessToken))
      .send(fuelLogData({fuelType}))
      .expect(201);
    const memberLog = created.body as FuelLogBody;
    memberLogIds.push(memberLog.id);
    expect(memberLog.createdByUserId).toBe(member.user.id);

    await request(server)
      .patch(`${url}/${adminLog.id}`)
      .set(bearer(member.accessToken))
      .send({cost: 1})
      .expect(403);
    await request(server)
      .delete(`${url}/${adminLog.id}`)
      .set(bearer(member.accessToken))
      .expect(403);

    // az admin a tag bejegyzeset is javithatja
    await request(server)
      .patch(`${url}/${memberLog.id}`)
      .set(bearer(admin.accessToken))
      .send({cost: 99.5})
      .expect(200);
  });

  // ---------- szinkron ----------

  async function push(mutations: object[], token = accessToken) {
    const res = await request(app.getHttpServer())
      .post(`${API}/sync/push`)
      .set(bearer(token))
      .send({deviceId: DEVICE, clientNow: new Date(), mutations})
      .expect(200);
    return res.body as PushBody;
  }

  async function pull(query: Record<string, string | number> = {}) {
    const res = await request(app.getHttpServer())
      .get(`${API}/sync/pull`)
      .set(bearer(accessToken))
      .query(query)
      .expect(200);
    return res.body as PullBody;
  }

  function mutation(
    entity: 'Vehicle' | 'FuelLog',
    id: string,
    data: object | null,
    baseVersion: number | null = null,
  ) {
    return {
      mutationId: randomUUID(),
      entity,
      op: data ? 'UPSERT' : 'DELETE',
      id,
      baseVersion,
      clientUpdatedAt: new Date(),
      ...(data ? {data} : {}),
    };
  }

  const newVehicle = () => ({
    make: 'Toyota',
    model: 'RAV4',
    year: 2021,
    currentMileage: 40000,
    fuelType: 'PLUGIN_HYBRID',
  });

  it('offline felvett jarmu + tankolas egy push-ban (a tankolas elol): a szulo megy elobb', async () => {
    const vehicleId = randomUUID();
    const logId = randomUUID();
    const log = mutation('FuelLog', logId, fuelLogData({vehicleId, fuelType: 'GASOLINE'}));
    const vehicle = mutation('Vehicle', vehicleId, newVehicle());

    const res = await push([log, vehicle]);
    expect(res.results.map((r) => r.status)).toEqual(['APPLIED', 'APPLIED']);

    const pulled = await pull({since: 0, limit: 1000});
    const change = pulled.changes.FuelLog.find((c) => c.id === logId);
    expect(change?.data).toMatchObject({
      vehicleId,
      fuelType: 'GASOLINE',
      unit: 'LITER',
      quantity: 40.5,
      cost: 145.8,
      fullTank: true,
    });
  });

  it('a jarmu meg nincs a szerveren -> DEFERRED, es nem mentodik el', async () => {
    const log = mutation('FuelLog', randomUUID(), fuelLogData({vehicleId: randomUUID()}));
    const first = await push([log]);
    expect(first.results[0].status).toBe('DEFERRED');
    // ugyanaz a mutationId ujra: nem DUPLICATE, mert a DEFERRED nem vegleges
    const again = await push([log]);
    expect(again.results[0].status).toBe('DEFERRED');
  });

  it('rossz uzemanyag, masik jarmure athelyezes -> REJECTED_INVALID', async () => {
    const wrong = await push([
      mutation('FuelLog', randomUUID(), fuelLogData({vehicleId: lpgVehicleId, fuelType: 'DIESEL'})),
    ]);
    expect(wrong.results[0]).toMatchObject({
      status: 'REJECTED_INVALID',
      error: {code: 'VALIDATION_FAILED'},
    });

    const logId = randomUUID();
    const created = await push([
      mutation('FuelLog', logId, fuelLogData({vehicleId: lpgVehicleId})),
    ]);
    const otherVehicleId = randomUUID();
    await push([mutation('Vehicle', otherVehicleId, {...newVehicle(), fuelType: 'LPG'})]);
    const moved = await push([
      mutation(
        'FuelLog',
        logId,
        fuelLogData({vehicleId: otherVehicleId}),
        created.results[0].version,
      ),
    ]);
    expect(moved.results[0]).toMatchObject({
      status: 'REJECTED_INVALID',
      error: {code: 'VALIDATION_FAILED'},
    });
  });

  it('idegen tankolas -> NOT_FOUND; a cegtag mas bejegyzeset nem torolheti -> FORBIDDEN', async () => {
    const foreignLog = await prisma.fuelLog.findFirstOrThrow({
      where: {vehicle: {owner: {email: SEED_USERS.otherPrivate}}, deletedAt: null},
    });
    const notFound = await push([mutation('FuelLog', foreignLog.id, null)]);
    expect(notFound.results[0]).toMatchObject({error: {code: 'NOT_FOUND'}});

    const member = await login(app, SEED_USERS.companyMember);
    const adminLog = await prisma.fuelLog.findFirstOrThrow({
      where: {
        deletedAt: null,
        createdBy: {email: SEED_USERS.companyAdmin},
        vehicle: {companyId: {not: null}, deletedAt: null},
      },
    });
    const forbidden = await push([mutation('FuelLog', adminLog.id, null)], member.accessToken);
    expect(forbidden.results[0]).toMatchObject({error: {code: 'FORBIDDEN'}});
  });

  it('tankolas torlese es a jarmu torlese -> tombstone a pull-ban; torolt jarmuhoz nem lehet rogziteni', async () => {
    const vehicleId = randomUUID();
    const keptId = randomUUID();
    const deletedId = randomUUID();
    const created = await push([
      mutation('Vehicle', vehicleId, newVehicle()),
      mutation('FuelLog', keptId, fuelLogData({vehicleId, fuelType: 'GASOLINE'})),
      mutation('FuelLog', deletedId, fuelLogData({vehicleId, fuelType: 'ELECTRIC'})),
    ]);
    const before = await pull({since: 0, limit: 1000});

    const deletedLog = await push([
      mutation('FuelLog', deletedId, null, created.results[2].version),
    ]);
    expect(deletedLog.results[0].status).toBe('APPLIED');
    const deletedVehicle = await push([
      mutation('Vehicle', vehicleId, null, created.results[0].version),
    ]);
    expect(deletedVehicle.results[0].status).toBe('APPLIED');

    const after = await pull({since: before.cursor, scope: before.scope});
    const ids: string[] = [keptId, deletedId];
    const tombstones = after.changes.FuelLog.filter((c) => ids.includes(c.id));
    expect(tombstones).toHaveLength(2);
    expect(tombstones.every((c) => c.deletedAt !== null && c.data === undefined)).toBe(true);

    const late = await push([
      mutation('FuelLog', randomUUID(), fuelLogData({vehicleId, fuelType: 'GASOLINE'})),
    ]);
    expect(late.results[0].status).toBe('REJECTED_STALE');
  });
});
