import {ArgumentsHost, Catch, ExceptionFilter} from '@nestjs/common';
import {BaseExceptionFilter} from '@nestjs/core';
import {Prisma} from '@prisma/client';

import {AppException} from '../errors/app.exception';
import {ErrorCode} from '../errors/error-code.enum';

// A gyakori Prisma hibakat HTTP valaszra forditja, hogy ne 500 legyen belole:
//   P2002 egyedi kulcs utkozes (pl. foglalt e-mail vagy VIN) -> 409 VALUE_TAKEN
//   P2025 a modositando/torlendo sor nem letezik              -> 404 NOT_FOUND
@Catch(Prisma.PrismaClientKnownRequestError)
export class PrismaExceptionFilter extends BaseExceptionFilter implements ExceptionFilter {
  catch(exception: Prisma.PrismaClientKnownRequestError, host: ArgumentsHost) {
    if (exception.code === 'P2002') {
      return super.catch(new AppException(ErrorCode.VALUE_TAKEN), host);
    }
    if (exception.code === 'P2025') {
      return super.catch(new AppException(ErrorCode.NOT_FOUND), host);
    }
    return super.catch(exception, host);
  }
}
