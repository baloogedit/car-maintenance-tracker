import {ApiError} from '@/api/apiClient';
import {API_BASE_URL} from '@/constants/apiConfig';
import i18n, {translateKey} from '@/i18n/i18n';

// A felhasznalonak szolo hibauzenet a beallitott nyelven. A backend hibakodot kuld
// ({code: 'VEHICLE_NOT_FOUND', ...}); a szoveg a forditasbol jon (errors.<KOD>).
// Ismeretlen kodnal a szerver sajat uzenete marad.
export function errorMessage(error: unknown): string {
  if (!(error instanceof ApiError)) {
    return i18n.t('errors.UNEXPECTED');
  }
  if (error.code === 'NETWORK_ERROR' && __DEV__) {
    // a cim csak fejleszteskor segit (pl. rossz IP), a felhasznalonak nem mond semmit
    return `${i18n.t('errors.NETWORK_ERROR')} (${API_BASE_URL})`;
  }
  if (error.code === 'VALIDATION_FAILED') {
    // ha ismert a megsertett szabaly (pl. tul gyakori jelszo), az pontosabb
    const rule = error.fields
      ?.flatMap((f) => f.rules)
      .find((r) => i18n.exists(`errors.rules.${r}`));
    if (rule) {
      return translateKey(`errors.rules.${rule}`);
    }
  }
  if (error.code === 'HTTP') {
    return i18n.t('errors.HTTP', {status: error.status});
  }
  return translateKey(`errors.${error.code}`, error.message);
}
