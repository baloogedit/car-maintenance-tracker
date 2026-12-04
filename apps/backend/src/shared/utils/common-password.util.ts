import {COMMON_PASSWORDS} from '../constants/common-passwords.constants';

const COMMON = new Set(COMMON_PASSWORDS);

// Igaz, ha a jelszo a gyakori jelszavak kozott van (kis-nagybetutol fuggetlenul,
// a szelso szokozok nelkul), vagy egyetlen ismetelt karakterbol all.
export function isCommonPassword(password: string): boolean {
  const normalized = password.trim().toLowerCase();
  return COMMON.has(normalized) || /^(.)\1*$/.test(normalized);
}
