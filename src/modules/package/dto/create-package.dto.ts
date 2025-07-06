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
  })
  @IsEmail()
  receiver_email!: string;

  @ApiProperty({ example: 1, description: 'ID de la sucursal de origen' })
  @IsInt()
  origin_id!: number;

  @ApiProperty({ example: 3, description: 'ID de la sucursal de destino' })
  @IsInt()
  destination_id!: number;

  @ApiProperty({ example: 2.5 })
  @IsNumber()
  @IsPositive()
  weight!: number;

  @ApiProperty({ example: 10.5 })
  @IsNumber()
  @IsPositive()
  height!: number;

  @ApiProperty({ example: 25.0 })
  @IsNumber()
  @IsPositive()
  length!: number;
}
