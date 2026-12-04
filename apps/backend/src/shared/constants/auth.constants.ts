// Az auth modul allandoi egy helyen.
export const BCRYPT_SALT_ROUNDS = 10;
export const REFRESH_TOKEN_BYTES = 48;
export const DEVICE_ID_MAX_LENGTH = 64;
// NIST SP 800-63B: hosszra epulo szabaly, nincs kotelezo nagybetu/szam/jel.
// A mobil app (apps/mobile/src/constants/validation.constants.ts) ugyanezt hasznalja.
export const PASSWORD_MIN_LENGTH = 8;
// a bcrypt csak az elso 72 bajtot hasznalja, a hosszabb jelszo vege nem szamitana
export const PASSWORD_MAX_BYTES = 72;
