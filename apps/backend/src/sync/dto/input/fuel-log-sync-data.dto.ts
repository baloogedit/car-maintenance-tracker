import {ApiProperty, OmitType} from '@nestjs/swagger';
import {IsUUID} from 'class-validator';

import {CreateFuelLogDto} from '../../../fuel-log/dto/input/create-fuel-log.dto';

// A FuelLog UPSERT mutation data mezoje: ugyanazok a mezok es szabalyok, mint a
// REST letrehozasnal (az id a mutation szintjen jon), plusz a jarmu, amihez tartozik.
// Az UPSERT a teljes sort kuldi: a hianyzo fullTank az alapertelmezes (true) lesz.
// A vehicleId kesobb nem modosithato (a handler checkUpdate-je utasitja el).
export class FuelLogSyncDataDto extends OmitType(CreateFuelLogDto, ['id'] as const) {
  @ApiProperty({format: 'uuid'})
  @IsUUID()
  vehicleId: string;
}
