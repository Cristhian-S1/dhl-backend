import {
  IsDate,
  IsIn,
  IsNotEmpty,
  IsNumber,
  IsPositive,
  IsString,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class newHistoryPackageDto {
  @ApiProperty({ example: 1, description: 'ID de la sucursal asociada' })
  @IsNumber()
  @IsNotEmpty()
  branches_id!: number;

  @ApiProperty({ example: 'PKG123456789', description: 'Número de guía del paquete' })
  @IsNotEmpty()
  @IsString()
  tracking_number!: string;

  @ApiProperty({
    type: String,
    format: 'date-time',
    example: '2024-05-17T15:30:00.000Z',
    description: 'Fecha del evento en el historial',
  })
  @IsDate()
  @Type(() => Date)
  date!: Date;

  @ApiProperty({
    enum: ['received', 'in transit', 'delivered', 'cancelled'],
    example: 'in transit',
    description: 'Estado del paquete en el historial',
  })
  @IsIn(['received', 'in transit', 'delivered', 'cancelled'])
  status!: string;

  @ApiProperty({ example: 'Paquete entregado en oficina', description: 'Descripción del evento' })
  @IsString()
  @IsNotEmpty()
  description!: string;

  @ApiProperty({ example: 45.50, description: 'Costo parcial del servicio', minimum: 0 })
  @IsNumber()
  @IsNotEmpty()
  @IsPositive()
  partial_cost?: number;
}
