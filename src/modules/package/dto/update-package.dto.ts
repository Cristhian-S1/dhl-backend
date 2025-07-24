import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsPositive, IsNumber, IsInt } from 'class-validator';

export class UpdatePackageDto {
  @ApiPropertyOptional({
    example: 4.2,
    description: 'Nuevo peso en kg',
  })
  @IsOptional()
  @IsNumber()
  @IsPositive()
  weight?: number;

  @ApiPropertyOptional({
    example: 30.0,
    description: 'Nueva altura en cm',
  })
  @IsOptional()
  @IsNumber()
  @IsPositive()
  height?: number;

  @ApiPropertyOptional({
    example: 50.0,
    description: 'Nueva longitud en cm',
  })
  @IsOptional()
  @IsNumber()
  @IsPositive()
  length?: number;

  @ApiPropertyOptional({
    example: 6,
    description: 'Nuevo ID de sucursal de destino',
  })
  @IsOptional()
  @IsInt()
  destination_id?: number;

  @ApiPropertyOptional({
    example: 25,
    description: 'Nuevo ID de asignación (null para desasignar)',
    nullable: true,
  })
  @IsOptional()
  assignment_id?: number | null;
}
