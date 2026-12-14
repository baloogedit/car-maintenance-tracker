import {HttpStatus} from '@nestjs/common';

import {ErrorCode} from './error-code.enum';

// Minden hibakodhoz egy helyen: milyen HTTP statusszal megy ki, es mi a
// fejlesztoi uzenete. A felhasznalo a mobil app forditasat latja (errors.<KOD>).
export const APP_ERRORS: Record<ErrorCode, {status: HttpStatus; message: string}> = {
  [ErrorCode.VALIDATION_FAILED]: {status: HttpStatus.BAD_REQUEST, message: 'Hibas adatok.'},
  [ErrorCode.UNAUTHORIZED]: {status: HttpStatus.UNAUTHORIZED, message: 'Bejelentkezes szukseges.'},
  [ErrorCode.FORBIDDEN]: {
    status: HttpStatus.FORBIDDEN,
    message: 'Ehhez a muvelethez nincs jogosultsagod.',
  },
  [ErrorCode.NOT_FOUND]: {status: HttpStatus.NOT_FOUND, message: 'Nem talalhato.'},
  [ErrorCode.VALUE_TAKEN]: {status: HttpStatus.CONFLICT, message: 'Ez az ertek mar foglalt.'},

  [ErrorCode.INVALID_CREDENTIALS]: {
    status: HttpStatus.UNAUTHORIZED,
    message: 'Hibas e-mail cim vagy jelszo.',
  },
  [ErrorCode.SESSION_INVALID]: {
    status: HttpStatus.UNAUTHORIZED,
    message: 'A munkamenet ervenytelen, jelentkezz be ujra.',
  },

  [ErrorCode.INVALID_JOIN_CODE]: {
    status: HttpStatus.NOT_FOUND,
    message: 'Ervenytelen csatlakozasi kod.',
  },
  [ErrorCode.COMPANY_NOT_FOUND]: {status: HttpStatus.NOT_FOUND, message: 'A ceg nem talalhato.'},
  [ErrorCode.ALREADY_IN_COMPANY]: {status: HttpStatus.CONFLICT, message: 'Mar egy ceg tagja vagy.'},
  [ErrorCode.ONLY_ADMIN_CANNOT_LEAVE]: {
    status: HttpStatus.CONFLICT,
    message: 'Te vagy a ceg egyetlen adminja. Kilepes elott nevezz ki egy masik admint.',
  },
  [ErrorCode.CANNOT_REMOVE_SELF]: {
    status: HttpStatus.FORBIDDEN,
    message: 'Sajat magadat a kilepessel tudod eltavolitani.',
  },
  [ErrorCode.MEMBER_NOT_FOUND]: {status: HttpStatus.NOT_FOUND, message: 'A tag nem talalhato.'},
  [ErrorCode.LAST_ADMIN]: {
    status: HttpStatus.CONFLICT,
    message: 'A cegnek legalabb egy adminja kell, hogy maradjon.',
  },

  [ErrorCode.VEHICLE_NOT_FOUND]: {status: HttpStatus.NOT_FOUND, message: 'A jarmu nem talalhato.'},
  [ErrorCode.VEHICLE_EDIT_FORBIDDEN]: {
    status: HttpStatus.FORBIDDEN,
    message: 'Ezt a jarmuvet nem modosithatod.',
  },
  [ErrorCode.ENTRY_EDIT_FORBIDDEN]: {
    status: HttpStatus.FORBIDDEN,
    message: 'Csak a sajat bejegyzeseidet modosithatod.',
  },
  [ErrorCode.FUEL_LOG_NOT_FOUND]: {
    status: HttpStatus.NOT_FOUND,
    message: 'A tankolas nem talalhato.',
  },
  [ErrorCode.FUEL_TYPE_NOT_ALLOWED]: {
    status: HttpStatus.BAD_REQUEST,
    message: 'Ehhez a jarmuhoz ez az uzemanyag nem rogzitheto.',
  },

  [ErrorCode.SYNC_RESET_REQUIRED]: {
    status: HttpStatus.GONE,
    message: 'A kurzor tul regi, teljes ujraszinkron kell (since=0).',
  },
};
