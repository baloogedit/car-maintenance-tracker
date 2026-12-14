import {HttpStatus} from '@nestjs/common';

import {AppException} from './app.exception';
import {ErrorCode} from './error-code.enum';

describe('AppException', () => {
  it('a kodhoz tartozo statuszt es egyseges valaszt ad', () => {
    const error = new AppException(ErrorCode.VEHICLE_NOT_FOUND);
    expect(error.getStatus()).toBe(HttpStatus.NOT_FOUND);
    expect(error.getResponse()).toEqual({
      statusCode: 404,
      code: 'VEHICLE_NOT_FOUND',
      message: 'A jarmu nem talalhato.',
    });
  });

  it('a details mezoi a valaszba kerulnek', () => {
    const error = new AppException(ErrorCode.FUEL_TYPE_NOT_ALLOWED, {allowed: ['LPG']});
    expect(error.getResponse()).toMatchObject({code: 'FUEL_TYPE_NOT_ALLOWED', allowed: ['LPG']});
  });
});
