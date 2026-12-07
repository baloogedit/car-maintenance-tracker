import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiTags,
} from '@nestjs/swagger';
import type {Vehicle} from '@prisma/client';

import {CurrentUser} from '../shared/decorators/current-user.decorator';
import {CurrentVehicle} from '../shared/decorators/current-vehicle.decorator';
import {VehicleAccessGuard} from '../shared/guards/vehicle-access.guard';
import type {JwtPayload} from '../shared/interfaces/jwt-payload.interface';
import {CreateFuelLogDto} from './dto/input/create-fuel-log.dto';
import {UpdateFuelLogDto} from './dto/input/update-fuel-log.dto';
import {FuelLogResponseDto} from './dto/output/fuel-log-response.dto';
import {FuelLogService} from './fuel-log.service';

// Minden utvonal egy jarmu alatt van: a VehicleAccessGuard elobb ellenorzi, hogy a
// felhasznalo latja-e a jarmuvet (kulonben 404), es betolti a @CurrentVehicle()-nek.
@ApiTags('fuel-logs')
@ApiBearerAuth()
@Controller('vehicles/:vehicleId/fuel-logs')
@UseGuards(VehicleAccessGuard)
export class FuelLogController {
  constructor(private readonly fuelLogs: FuelLogService) {}

  @Get()
  @ApiOkResponse({type: [FuelLogResponseDto]})
  findAll(@CurrentVehicle() vehicle: Vehicle) {
    return this.fuelLogs.findAll(vehicle);
  }

  @Post()
  @ApiCreatedResponse({type: FuelLogResponseDto})
  create(
    @CurrentUser() user: JwtPayload,
    @CurrentVehicle() vehicle: Vehicle,
    @Body() dto: CreateFuelLogDto,
  ) {
    return this.fuelLogs.create(user, vehicle, dto);
  }

  @Get(':fuelLogId')
  @ApiOkResponse({type: FuelLogResponseDto})
  findOne(@CurrentVehicle() vehicle: Vehicle, @Param('fuelLogId') fuelLogId: string) {
    return this.fuelLogs.findOne(vehicle, fuelLogId);
  }

  @Patch(':fuelLogId')
  @ApiOkResponse({type: FuelLogResponseDto})
  update(
    @CurrentUser() user: JwtPayload,
    @CurrentVehicle() vehicle: Vehicle,
    @Param('fuelLogId') fuelLogId: string,
    @Body() dto: UpdateFuelLogDto,
  ) {
    return this.fuelLogs.update(user, vehicle, fuelLogId, dto);
  }

  @Delete(':fuelLogId')
  @ApiNoContentResponse()
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(
    @CurrentUser() user: JwtPayload,
    @CurrentVehicle() vehicle: Vehicle,
    @Param('fuelLogId') fuelLogId: string,
  ) {
    return this.fuelLogs.remove(user, vehicle, fuelLogId);
  }
}
