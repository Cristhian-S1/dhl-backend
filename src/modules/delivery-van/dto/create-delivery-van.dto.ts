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
    description: 'Placa única del vehículo',
  })
  @IsNotEmpty()
  @IsString()
  license_plate!: string;

  @ApiProperty({
    example: 'Ford Transit 2023',
    description: 'Modelo del vehículo',
  })
  @IsNotEmpty()
  @IsString()
  model!: string;

  @ApiProperty({
    example: 1500,
    description: 'Capacidad de carga en kilogramos',
  })
  @IsNotEmpty()
  @IsNumber()
  @IsPositive()
  capacity!: number;

  @ApiProperty({
    example: 12.5,
    description: 'Capacidad volumétrica en metros cúbicos',
  })
  @IsNotEmpty()
  @IsNumber()
  @IsPositive()
  volumen_capacity!: number;

  @ApiProperty({
    example: 1,
    description: 'ID de la sucursal asignada',
  })
  @IsNotEmpty()
  @IsInt()
  @IsPositive()
  branch_id!: number;
}
