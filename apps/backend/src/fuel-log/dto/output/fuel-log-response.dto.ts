import {ApiProperty} from '@nestjs/swagger';

import {FUEL_LOG_FUEL_TYPES} from '../../../shared/constants/fuel-log.constants';
import {FuelUnit} from '../../../shared/enums/fuel-unit.enum';

// Egy tankolas kifele mutathato adatai. Az osszegek szamkent mennek ki (az
// adatbazisban Decimal), a deletedAt nincs benne, mert torolt sor nem kerul a valaszba.
export class FuelLogResponseDto {
  @ApiProperty({format: 'uuid'})
  id: string;

  @ApiProperty({format: 'uuid'})
  vehicleId: string;

  @ApiProperty({format: 'uuid', description: 'Aki rogzitette'})
  createdByUserId: string;

  @ApiProperty()
  date: Date;

  @ApiProperty({example: 182500})
  mileage: number;

  @ApiProperty({example: 42.5})
  quantity: number;

  @ApiProperty({enum: FuelUnit})
  unit: string;

  @ApiProperty({example: 310.25})
  cost: number;

  @ApiProperty({enum: FUEL_LOG_FUEL_TYPES})
  fuelType: string;

  @ApiProperty()
  fullTank: boolean;

  @ApiProperty()
  clientUpdatedAt: Date;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;
}
