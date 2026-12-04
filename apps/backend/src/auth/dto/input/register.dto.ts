import {ApiProperty, ApiPropertyOptional} from '@nestjs/swagger';
import {
  IsByteLength,
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

import {
  DEVICE_ID_MAX_LENGTH,
  PASSWORD_MAX_BYTES,
  PASSWORD_MIN_LENGTH,
} from '../../../shared/constants/auth.constants';
import {IsNotCommonPassword} from '../../../shared/decorators/is-not-common-password.decorator';

export class RegisterDto {
  @ApiProperty({example: 'uj.felhasznalo@teszt.hu'})
  @IsEmail()
  email: string;

  // csak hossz + tiltolista, nincs kotelezo nagybetu/szam (NIST SP 800-63B)
  @ApiProperty({example: 'lila-traktor-szerviz', minLength: PASSWORD_MIN_LENGTH})
  @IsString()
  @MinLength(PASSWORD_MIN_LENGTH, {
    message: `A jelszó legalább ${PASSWORD_MIN_LENGTH} karakter legyen.`,
  })
  @IsByteLength(0, PASSWORD_MAX_BYTES, {
    message: `A jelszó túl hosszú (legfeljebb ${PASSWORD_MAX_BYTES} bájt, ékezetes betűből kevesebb fér bele).`,
  })
  @IsNotCommonPassword()
  password: string;

  @ApiProperty({example: 'Anna'})
  @IsString()
  @IsNotEmpty()
  firstName: string;

  @ApiPropertyOptional({example: 'Kiss'})
  @IsOptional()
  @IsString()
  lastName?: string;

  @ApiPropertyOptional({description: 'Az eszkoz azonositoja (a mobil app generalja)'})
  @IsOptional()
  @IsString()
  @MaxLength(DEVICE_ID_MAX_LENGTH)
  deviceId?: string;
}
