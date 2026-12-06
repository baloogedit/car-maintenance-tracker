import {ApiProperty, ApiPropertyOptional} from '@nestjs/swagger';
import {Type} from 'class-transformer';
import {
  IsBoolean,
  IsDate,
  IsIn,
  IsInt,
  IsNumber,
  IsOptional,
  IsUUID,
  Max,
  Min,
} from 'class-validator';

import {
  FUEL_LOG_DECIMAL_PLACES,
  FUEL_LOG_FUEL_TYPES,
  FUEL_LOG_MAX_COST,
  FUEL_LOG_MAX_QUANTITY,
  FUEL_LOG_MIN_QUANTITY,
} from '../../../shared/constants/fuel-log.constants';
import {FuelType} from '../../../shared/enums/fuel-type.enum';

const TWO_DECIMALS = {maxDecimalPlaces: FUEL_LOG_DECIMAL_PLACES};

// A mertekegyseg (unit) nincs benne: az uzemanyagbol kovetkezik (fuel-log.policy.ts).
export class CreateFuelLogDto {
  @ApiPropertyOptional({
    description:
      'Offline letrehozasnal a mobil app altal generalt UUID; ha nincs, a szerver general',
  })
  @IsOptional()
  @IsUUID()
  id?: string;

  @ApiProperty({example: '2026-12-04T08:30:00.000Z'})
  @Type(() => Date)
  @IsDate()
  date: Date;

  @ApiProperty({example: 182500, description: 'Km-ora allas a tankolaskor'})
  @IsInt()
  @Min(0)
  mileage: number;

  @ApiProperty({example: 42.5, description: 'Liter, elektromosnal kWh'})
  @IsNumber(TWO_DECIMALS)
  @Min(FUEL_LOG_MIN_QUANTITY)
  @Max(FUEL_LOG_MAX_QUANTITY)
  quantity: number;

  @ApiProperty({example: 310.25, description: 'Fizetett osszeg (RON)'})
  @IsNumber(TWO_DECIMALS)
  @Min(0)
  @Max(FUEL_LOG_MAX_COST)
  cost: number;

  @ApiProperty({
    enum: FUEL_LOG_FUEL_TYPES,
    description: 'Mit tankolt. A jarmu tipusahoz illenie kell (pl. LPG-s autonal LPG vagy benzin).',
  })
  @IsIn(FUEL_LOG_FUEL_TYPES)
  fuelType: FuelType;

  @ApiPropertyOptional({default: true, description: 'Tele tank (a fogyasztas szamitasahoz)'})
  @IsOptional()
  @IsBoolean()
  fullTank?: boolean;
}
