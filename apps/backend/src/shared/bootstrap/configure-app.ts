import {INestApplication, ValidationPipe} from '@nestjs/common';
import {HttpAdapterHost} from '@nestjs/core';

import {AppException} from '../errors/app.exception';
import {ErrorCode} from '../errors/error-code.enum';
import {collectMessages, toFieldErrors} from '../errors/validation-errors.util';
import {PrismaExceptionFilter} from '../filters/prisma-exception.filter';
import {parseCorsOrigins} from '../utils/cors-origins.util';

export const API_PREFIX = 'api/v1';

// A main.ts es az e2e tesztek kozos beallitasai, hogy a teszt ugyanazt az
// alkalmazast lassa, mint ami elindul.
export function configureApp(app: INestApplication) {
  app.setGlobalPrefix(API_PREFIX);

  // CORS csak a bongeszoben futo apphoz (Expo web) kell: a telefon nem kuld Origin
  // fejlecet, igy ott nem szamit. Az engedelyezett cimek: CORS_ORIGINS a .env-ben.
  app.enableCors({origin: parseCorsOrigins(process.env.CORS_ORIGINS)});

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // ismeretlen mezo eldobva
      transform: true, // a DTO osztaly peldanya jon (pl. Date a datum stringbol)
      // a hibas mezok a tobbi hibaval azonos alaku valaszban, a megsertett szabalyok neveivel:
      // {statusCode: 400, code: 'VALIDATION_FAILED', message: [...], fields: [{field, rules}]}
      exceptionFactory: (errors) =>
        new AppException(ErrorCode.VALIDATION_FAILED, {
          message: collectMessages(errors),
          fields: toFieldErrors(errors),
        }),
    }),
  );
  app.useGlobalFilters(new PrismaExceptionFilter(app.get(HttpAdapterHost).httpAdapter));
}
