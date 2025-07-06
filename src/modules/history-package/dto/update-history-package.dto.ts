import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsDate, IsEnum, IsInt, IsNumber, IsOptional } from 'class-validator';
import {
  PACKAGE_HISTORY_STATUS,
  PackageHistoryStatus,
} from 'src/common/constants/package.constants';

export class UpdatePackageHistoryDto {
  @ApiPropertyOptional({
    enum: PACKAGE_HISTORY_STATUS,
    example: 'delivered',
    description: 'Nuevo estado del paquete',
  })
  @IsOptional()
  @IsEnum(PACKAGE_HISTORY_STATUS)
  status?: PackageHistoryStatus;

  @ApiPropertyOptional({
    example: new Date().toISOString(),
    description: 'Fecha del registro',
  })
  @IsOptional()
  @IsDate()
  date?: Date;

  @ApiPropertyOptional({ example: 2000, description: 'Nuevo costo parcial' })
  @IsOptional()
  @IsNumber()
  partial_cost?: number;
}
