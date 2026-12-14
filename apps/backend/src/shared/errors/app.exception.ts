import {HttpException} from '@nestjs/common';

import {APP_ERRORS} from './app-errors';
import {ErrorCode} from './error-code.enum';

// Az alkalmazas sajat hibaja. A valasz mindig ugyanolyan alaku:
//   {statusCode, code, message, ...details}
// pl. {statusCode: 404, code: 'VEHICLE_NOT_FOUND', message: 'A jarmu nem talalhato.'}
// A statusz es az uzenet az APP_ERRORS tablabol jon, igy a hivo csak a kodot adja meg.
// A details plusz adat a kliensnek (pl. a hibas mezok listaja, vagy az engedelyezett ertekek).
export class AppException extends HttpException {
  constructor(
    readonly code: ErrorCode,
    details: Record<string, unknown> = {},
  ) {
    const {status, message} = APP_ERRORS[code];
    super({statusCode: status, code, message, ...details}, status);
  }
}
