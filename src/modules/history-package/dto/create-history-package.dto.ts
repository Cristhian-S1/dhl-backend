import { ApiProperty } from '@nestjs/swagger';
import { IsDate, IsEnum, IsInt, IsNumber, IsOptional } from 'class-validator';
import {
  PACKAGE_HISTORY_STATUS,
  PackageHistoryStatus,
} from 'src/common/constants/package.constants';

export class CreatePackageHistoryDto {
  @ApiProperty({ example: 5, description: 'ID del paquete asociado' })
  @IsInt()
  package_id?: number;

  @ApiProperty({ example: 3, description: 'ID de la sucursal (branch)' })
  @IsInt()
  branch_id!: number;

  @ApiProperty({
    enum: PACKAGE_HISTORY_STATUS,
    example: 'in transit',
    description: 'Estado del paquete en esta etapa',
  })
  @IsEnum(PACKAGE_HISTORY_STATUS)
  status!: PackageHistoryStatus;

  @ApiProperty({ example: 1500, description: 'Costo parcial registrado' })
  @IsNumber()
  partial_cost!: number;

  @ApiProperty({
    example: new Date().toISOString(),
    description: 'Fecha del registro (opcional)',
    required: false,
  })
  @IsOptional()
  @IsDate()
  date?: Date;
}
