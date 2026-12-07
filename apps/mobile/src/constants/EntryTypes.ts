import type {IconName} from '@/components/atoms/Icon';

// A jarmuhoz rogzitheto bejegyzesek fajtai. Most csak a tankolas kesz; a tobbi a
// kovetkezo funkciokkal jon, addig a szuroben es az uj bejegyzes ablakban
// "Hamarosan" latszik. Uj fajta = uj sor ezekben a tablakban.
export type EntryType = 'fuel' | 'service' | 'insurance';

export const ENTRY_TYPES: EntryType[] = ['fuel', 'service', 'insurance'];

export const ENTRY_TYPE_LABELS: Record<EntryType, string> = {
  fuel: 'Tankolás',
  service: 'Szerviz',
  insurance: 'Biztosítás',
};

// ami meg nincs kesz
export const ENTRY_TYPES_SOON: EntryType[] = ['service', 'insurance'];

export const ENTRY_TYPE_ICONS: Record<EntryType, IconName> = {
  fuel: {ios: 'fuelpump.fill', android: 'local_gas_station', web: 'local_gas_station'},
  service: {ios: 'wrench.and.screwdriver.fill', android: 'build', web: 'build'},
  insurance: {ios: 'shield.fill', android: 'shield', web: 'shield'},
};
