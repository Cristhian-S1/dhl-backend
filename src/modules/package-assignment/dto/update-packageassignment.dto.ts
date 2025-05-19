import { IsEnum, IsOptional, IsInt } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdatePackageListAssignmentDto {
  @ApiPropertyOptional({
    description: 'Estado de la asignación',
    enum: ['creado', 'en progreso', 'terminado'],
    example: 'en progreso',
  })
  @IsEnum(['creado', 'en progreso', 'terminado'])
  @IsOptional()
  status?: 'creado' | 'en progreso' | 'terminado';

  @ApiPropertyOptional({
    description: 'ID del repartidor (courier)',
    example: 2,
  })
  @IsInt()
  @IsOptional()
  couriers_id?: number;

  @ApiPropertyOptional({
    description: 'ID de la camioneta de reparto (van)',
    example: 5,
  })
  @IsInt()
  @IsOptional()
  van_id?: number;
}
