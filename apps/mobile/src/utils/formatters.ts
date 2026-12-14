import i18n, {currentLocale} from '@/i18n/i18n';
import type {FuelUnit} from '@/types/fuelLog.types';
import type {Vehicle} from '@/types/vehicle.types';

export function vehicleTitle(vehicle: Vehicle): string {
  return `${vehicle.make} ${vehicle.model}`;
}

// Rovid cim a jarmu adatlapjanak fejlecebe: a rendszam, ha nincs, a marka es tipus.
export function vehicleShortTitle(vehicle: Vehicle): string {
  return vehicle.licensePlate ?? vehicleTitle(vehicle);
}

// A szamok es datumok a beallitott nyelv szerint (hu-HU: 1 234,5; en-GB: 1,234.5).
export function formatMileage(km: number): string {
  return `${km.toLocaleString(currentLocale())} km`;
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString(currentLocale());
}

export function fullName(person: {firstName: string; lastName: string | null}): string {
  return [person.lastName, person.firstName].filter(Boolean).join(' ');
}

export function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString(currentLocale(), {dateStyle: 'short', timeStyle: 'short'});
}

// Penzosszeg RON-ban, ket tizedesjeggyel (pl. "310,25 RON").
export function formatMoney(amount: number): string {
  const value = amount.toLocaleString(currentLocale(), {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return `${value} RON`;
}

// Tankolt mennyiseg a mertekegyseggel (pl. "42,5 l", "25 kWh").
export function formatQuantity(quantity: number, unit: FuelUnit): string {
  const value = quantity.toLocaleString(currentLocale(), {maximumFractionDigits: 2});
  return `${value} ${i18n.t(`unit.${unit}`)}`;
}

// Az urlap datum erteke (ev-ho-nap) Date-kent, a helyi ido szerinti delben: igy a
// datum idozonatol fuggetlenul ugyanarra a napra esik. Ervenytelen napra
// (pl. 2026-02-31) null.
export function fromDateInput(value: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) {
    return null;
  }
  const [year, month, day] = [Number(match[1]), Number(match[2]), Number(match[3])];
  const date = new Date(year, month - 1, day, 12);
  return date.getMonth() === month - 1 && date.getDate() === day ? date : null;
}

// Datum az urlap mezojebe (ev-ho-nap, pl. 2026-12-04), a telefon helyi ideje szerint.
export function toDateInput(iso: string): string {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}
