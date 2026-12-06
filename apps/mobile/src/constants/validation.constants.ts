// A backend DTO-k korlatai (apps/backend/src/shared/constants), hogy a hibat
// mar a telefonon jelezzuk, ne csak a szerver 400-as valaszaban.

// csak hossz, nincs kotelezo nagybetu/szam (NIST SP 800-63B); a gyakori jelszavakat a backend utasitja el
export const PASSWORD_MIN_LENGTH = 8;
// a bcrypt csak az elso 72 bajtot hasznalja (ekezetes betu = 2 bajt)
export const PASSWORD_MAX_BYTES = 72;
export const VEHICLE_MIN_YEAR = 1900;
export const VEHICLE_MAX_YEAR = 2100;
export const VIN_LENGTH = 17;
export const VEHICLE_TEXT_MAX_LENGTH = 100;
export const LICENSE_PLATE_MAX_LENGTH = 20;
export const COMPANY_NAME_MAX_LENGTH = 100;
export const TAX_ID_MAX_LENGTH = 32;
export const JOIN_CODE_MAX_LENGTH = 16;

// tankolas: a felso korlatok csak az elgepelest fogjak meg (pl. egy nullaval tobb)
export const FUEL_LOG_MAX_QUANTITY = 2000;
export const FUEL_LOG_MAX_COST = 100000;
