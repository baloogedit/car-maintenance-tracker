import {Injectable} from '@nestjs/common';
import {FuelLog, Vehicle} from '@prisma/client';

import {NOT_DELETED} from '../shared/constants/soft-delete.constants';
import {AppException} from '../shared/errors/app.exception';
import {ErrorCode} from '../shared/errors/error-code.enum';
import {JwtPayload} from '../shared/interfaces/jwt-payload.interface';
import {AccessService} from '../shared/modules/access/access.service';
import {PrismaService} from '../shared/modules/db/prisma.service';
import {
  allowedFuelLogTypes,
  fuelUnitOf,
  isFuelLogTypeAllowed,
} from '../shared/policies/fuel-log.policy';
import {CreateFuelLogDto} from './dto/input/create-fuel-log.dto';
import {UpdateFuelLogDto} from './dto/input/update-fuel-log.dto';
import {FuelLogResponseDto} from './dto/output/fuel-log-response.dto';
import {toFuelLogResponse} from './mapper/fuel-log.mapper';

// Egy jarmu tankolasai. A jarmuvet a VehicleAccessGuard mar betoltotte es
// ellenorizte (lathato-e), igy itt csak a bejegyzes szintu szabalyok vannak:
// rogziteni barki tud, aki latja a jarmuvet; modositani/torolni a szerzo, a
// jarmu tulajdonosa es ceges jarmunel az admin (AccessService.assertCanEditEntry).
@Injectable()
export class FuelLogService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly access: AccessService,
  ) {}

  async findAll(vehicle: Vehicle): Promise<FuelLogResponseDto[]> {
    const logs = await this.prisma.fuelLog.findMany({
      where: {vehicleId: vehicle.id, ...NOT_DELETED},
      orderBy: [{date: 'desc'}, {mileage: 'desc'}],
    });
    return logs.map(toFuelLogResponse);
  }

  async findOne(vehicle: Vehicle, fuelLogId: string): Promise<FuelLogResponseDto> {
    return toFuelLogResponse(await this.getEntry(vehicle, fuelLogId));
  }

  async create(
    user: JwtPayload,
    vehicle: Vehicle,
    dto: CreateFuelLogDto,
  ): Promise<FuelLogResponseDto> {
    assertFuelTypeFits(vehicle, dto.fuelType);
    const log = await this.prisma.fuelLog.create({
      data: {
        ...dto,
        vehicleId: vehicle.id,
        createdByUserId: user.sub,
        unit: fuelUnitOf(dto.fuelType),
        clientUpdatedAt: new Date(),
      },
    });
    return toFuelLogResponse(log);
  }

  async update(
    user: JwtPayload,
    vehicle: Vehicle,
    fuelLogId: string,
    dto: UpdateFuelLogDto,
  ): Promise<FuelLogResponseDto> {
    const entry = await this.getEntry(vehicle, fuelLogId);
    this.access.assertCanEditEntry(user, vehicle, entry);
    if (dto.fuelType) assertFuelTypeFits(vehicle, dto.fuelType);
    const updated = await this.prisma.fuelLog.update({
      where: {id: entry.id},
      data: {
        ...dto,
        ...(dto.fuelType ? {unit: fuelUnitOf(dto.fuelType)} : {}),
        clientUpdatedAt: new Date(),
      },
    });
    return toFuelLogResponse(updated);
  }

  // Soft delete: a tombstone a szinkronnal minden eszkozre eljut.
  async remove(user: JwtPayload, vehicle: Vehicle, fuelLogId: string): Promise<void> {
    const entry = await this.getEntry(vehicle, fuelLogId);
    this.access.assertCanEditEntry(user, vehicle, entry);
    const now = new Date();
    await this.prisma.fuelLog.update({
      where: {id: entry.id},
      data: {deletedAt: now, clientUpdatedAt: now},
    });
  }

  // A bejegyzes csak a sajat jarmuve alatt talalhato: masik jarmu id-javal 404.
  private async getEntry(vehicle: Vehicle, fuelLogId: string): Promise<FuelLog> {
    const entry = await this.prisma.fuelLog.findFirst({
      where: {id: fuelLogId, vehicleId: vehicle.id, ...NOT_DELETED},
    });
    if (!entry) {
      throw new AppException(ErrorCode.FUEL_LOG_NOT_FOUND);
    }
    return entry;
  }
}

function assertFuelTypeFits(vehicle: Vehicle, fuelType: string): void {
  if (!isFuelLogTypeAllowed(vehicle.fuelType, fuelType)) {
    throw new AppException(ErrorCode.FUEL_TYPE_NOT_ALLOWED, {
      allowed: allowedFuelLogTypes(vehicle.fuelType),
    });
  }
}
