import {Module} from '@nestjs/common';
import {ConfigModule} from '@nestjs/config';
import {ScheduleModule} from '@nestjs/schedule';

import {AuthModule} from './auth/auth.module';
import {CompanyModule} from './company/company.module';
import {FuelLogModule} from './fuel-log/fuel-log.module';
import {HealthModule} from './health/health.module';
import {validateEnv} from './shared/config/env.validation';
import {SharedModule} from './shared/shared.module';
import {SyncModule} from './sync/sync.module';
import {VehicleModule} from './vehicle/vehicle.module';

// A modulfa gyokere. Uj funkcio = uj feature modul a sajat mappajaban,
// amit itt kell felvenni az imports listaba.
@Module({
  imports: [
    ConfigModule.forRoot({isGlobal: true, validate: validateEnv}),
    ScheduleModule.forRoot(), // idozitett feladatok (@Cron), pl. a szinkron takaritas
    SharedModule,
    AuthModule,
    CompanyModule,
    HealthModule,
    VehicleModule,
    FuelLogModule,
    SyncModule,
  ],
})
export class AppModule {}
