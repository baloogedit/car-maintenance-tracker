import type {User} from '@/types/auth.types';
import type {Vehicle} from '@/types/vehicle.types';

// Ugyanazok a szabalyok, mint a backend shared/policies/vehicle-access.policy.ts-ben.
// A felulet csak ezek alapjan mutat szerkeszto gombokat; a vegso dontes a szervere.

type VehicleOwnership = Pick<Vehicle, 'ownerUserId' | 'companyId'>;

// Jarmu: a tulajdonos, vagy ceges jarmunel a ceg adminja.
export function canEditVehicle(user: User, vehicle: VehicleOwnership): boolean {
  if (vehicle.ownerUserId === user.id) {
    return true;
  }
  return (
    user.role === 'COMPANY_ADMIN' &&
    vehicle.companyId !== null &&
    vehicle.companyId === user.companyId
  );
}

// Bejegyzes (pl. tankolas): a szerzoje; a jarmu tulajdonosa es a ceg adminja barmelyiket,
// a cegtag csak a sajatjat.
export function canEditEntry(
  user: User,
  vehicle: VehicleOwnership,
  entry: {createdByUserId: string},
): boolean {
  if (entry.createdByUserId === user.id) {
    return true;
  }
  if (user.role === 'COMPANY_MEMBER') {
    return false;
  }
  return canEditVehicle(user, vehicle);
}
