import { IsInt, IsOptional, IsDate } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreatePackageListAssignmentDto {
  @ApiProperty({
    description: 'ID del repartidor (courier)',
    example: 1,
  })
  @IsInt()
  couriers_id!: number;

  @ApiProperty({
    description: 'ID de la camioneta de reparto (van)',
    example: 3,
  })
  @IsInt()
  van_id!: number;

  @ApiPropertyOptional({
    description: 'Fecha y hora de la asignación',
    example: '2025-06-01T10:00:00Z',
    type: String,
    format: 'date-time',
  })
  @IsOptional()
  @IsDate()
  assigned_at?: Date;
}
