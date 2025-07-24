import { ApiProperty } from '@nestjs/swagger';
import {
  IsEmail,
  IsString,
  IsNumber,
  IsPositive,
  IsInt,
} from 'class-validator';

export class CreatePackageDto {
  @ApiProperty({
    example: 'cliente@correo.com',
    description: 'Email del receptor',
    format: 'email',
  })
  @IsEmail()
  receiver_email!: string;

  @ApiProperty({ example: 1, description: 'ID de la sucursal de origen' })
  @IsInt()
  origin_id!: number;

  @ApiProperty({ example: 3, description: 'ID de la sucursal de destino' })
  @IsInt()
  destination_id!: number;

  @ApiProperty({
    example: 3.2,
    description: 'Peso del paquete en kilogramos',
  })
  @IsNumber()
  @IsPositive()
  weight!: number;

  @ApiProperty({
    example: 25.0,
    description: 'Altura del paquete en centímetros',
  })
  @IsNumber()
  @IsPositive()
  height!: number;

  @ApiProperty({
    example: 40.0,
    description: 'Longitud del paquete en centímetros',
  })
  @IsNumber()
  @IsPositive()
  length!: number;
}
