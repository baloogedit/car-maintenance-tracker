import {OmitType, PartialType} from '@nestjs/swagger';

import {CreateFuelLogDto} from './create-fuel-log.dto';

// Modositasnal minden mezo opcionalis; az id nem modosithato (a whitelist eldobja).
export class UpdateFuelLogDto extends PartialType(OmitType(CreateFuelLogDto, ['id'] as const)) {}
