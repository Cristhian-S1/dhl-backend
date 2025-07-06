import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsPositive, IsNumber, IsInt } from 'class-validator';

export class UpdatePackageDto {
  @ApiPropertyOptional({ example: 2.5 })
  @IsOptional()
  @IsNumber()
  @IsPositive()
  weight?: number;

  @ApiPropertyOptional({ example: 15.0 })
  @IsOptional()
  @IsNumber()
  @IsPositive()
  height?: number;

  @ApiPropertyOptional({ example: 30.0 })
  @IsOptional()
  @IsNumber()
  @IsPositive()
  length?: number;

  @ApiPropertyOptional({
    example: 3,
    description: 'ID de nueva sucursal de destino',
  })
  @IsOptional()
  @IsInt()
  destination_id?: number;

  @ApiPropertyOptional({
    example: 5,
    description: 'ID de la asignación (o null para quitarla)',
  })
  @IsOptional()
  assignment_id?: number | null;
}
