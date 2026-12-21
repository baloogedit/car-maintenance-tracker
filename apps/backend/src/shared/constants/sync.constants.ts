import {SyncEntity} from '../enums/sync-entity.enum';

// Egy push kerdesben legfeljebb ennyi mutation lehet.
export const SYNC_PUSH_MAX_MUTATIONS = 100;

// A pull oldalmerete: alapertelmezes es felso korlat (sor, az osszes tablara egyutt).
export const SYNC_PULL_DEFAULT_LIMIT = 500;
export const SYNC_PULL_MAX_LIMIT = 1000;

// A push a mutationoket ebben a sorrendben dolgozza fel (szulo a gyerek elott),
// barmilyen sorrendben is kuldi oket a kliens. A pull is ebben a sorrendben
// adja a tablakat. Bovitesnel: Vehicle -> MaintenanceLog -> MaintenanceOperation
// -> FuelLog, Insurance, VehicleTax, VehicleEvent, ObdScan -> ObdErrorCode -> Attachment.
export const SYNC_ENTITY_ORDER: readonly SyncEntity[] = [SyncEntity.Vehicle, SyncEntity.FuelLog];

// SyncState kulcs: a tombstone takaritas soran fizikailag torolt legnagyobb
// version. Ennel regebbi since-ra a pull 410-et ad (teljes ujraszinkron).
export const SYNC_STATE_PURGED_VERSION = 'purgedVersion';

// Takaritas (sync/cleanup/): a SyncMutation sorok (idempotencia) ennyi nap utan
// torlodnek; addig egy elveszett valasz utani ujrakuldes DUPLICATE-et kap. A
// tombstone-ok (torolt sorok) ennyi nap utan fizikailag is torlodnek; az ennel
// regebben szinkronizalt telefon teljes ujraszinkront kap (410).
export const SYNC_MUTATION_RETENTION_DAYS = 30;
export const SYNC_TOMBSTONE_RETENTION_DAYS = 90;
