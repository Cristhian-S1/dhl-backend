// delivery-van/dto/create-delivery-van.dto.ts
import { ApiProperty } from '@nestjs/swagger';
import {
  IsNotEmpty,
  IsString,
  IsNumber,
  IsPositive,
  IsInt,
} from 'class-validator';

export class CreateDeliveryVanDto {
  @ApiProperty({
    example: 'ABC-1234',
    description: 'Placa de matrícula única del vehículo',
  })
  @IsNotEmpty()
  @IsString()
  license_plate!: string;

  @ApiProperty({
    example: 'Mercedes Sprinter 2023',
    description: 'Modelo y año del vehículo',
  })
  @IsNotEmpty()
  @IsString()
  model!: string;

  @ApiProperty({
    example: 1500,
    description: 'Capacidad máxima de carga en kilogramos',
    minimum: 500,
  })
  @IsNotEmpty()
  @IsNumber()
  @IsPositive()
  capacity!: number;

  @ApiProperty({
    example: 12.5,
    description: 'Volumen máximo de carga en metros cúbicos',
    minimum: 5,
  })
  @IsNotEmpty()
  @IsNumber()
  @IsPositive()
  volumen_capacity!: number;

  @ApiProperty({
    example: 3,
    description: 'ID de la sucursal asignada',
    type: 'integer',
  })
  @IsNotEmpty()
  @IsInt()
  @IsPositive()
  branch_id!: number;
}
