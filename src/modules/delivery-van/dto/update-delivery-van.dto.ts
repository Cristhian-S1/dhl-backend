import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsInt,
  IsNumber,
  IsOptional,
  IsPositive,
  IsBoolean,
} from 'class-validator';

export class UpdateDeliveryVanDto {
  @ApiPropertyOptional({
    example: 1400,
    description: 'Capacidad de carga en kilogramos',
  })
  @IsOptional()
  @IsNumber()
  @IsPositive()
  capacity?: number;

  @ApiPropertyOptional({
    example: 12.5,
    description: 'Capacidad volumétrica en metros cúbicos',
  })
  @IsOptional()
  @IsNumber()
  @IsPositive()
  volumen_capacity?: number;

  @ApiPropertyOptional({
    example: 1,
    description: 'ID de la sucursal asignada',
  })
  @IsOptional()
  @IsInt()
  @IsPositive()
  branch_id?: number;

  @ApiPropertyOptional({
    example: true,
    description: 'Indica si la van está en uso',
  })
  @IsOptional()
  @IsBoolean()
  isInUse?: boolean;

  @ApiPropertyOptional({
    example: true,
    description: 'Indica si la van está activa',
  })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
