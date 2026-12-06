import {Module} from '@nestjs/common';

import {FuelLogController} from './fuel-log.controller';
import {FuelLogService} from './fuel-log.service';

// Az AccessService (VehicleAccessGuard) a globalis SharedModule-bol jon.
@Module({
  controllers: [FuelLogController],
  providers: [FuelLogService],
})
export class FuelLogModule {}
