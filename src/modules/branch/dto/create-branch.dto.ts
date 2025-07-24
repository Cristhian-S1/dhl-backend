import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, Matches } from 'class-validator';

export class CreateBranchDto {
  @ApiProperty({
    example: 'Sucursal Quito Norte',
    description: 'Nombre único de la sucursal',
    maxLength: 100,
  })
  @IsNotEmpty()
  @IsString()
  name!: string;

  @ApiProperty({
    example: 'Av. Amazonas N34-451',
    description: 'Dirección física completa de la sucursal',
  })
  @IsNotEmpty()
  @IsString()
  address!: string;

  @ApiProperty({
    example: 'Ecuador',
    description: 'País donde se ubica la sucursal',
    enum: ['Ecuador', 'Colombia', 'Perú', 'Chile'],
  })
  @IsNotEmpty()
  @IsString()
  country!: string;

  @ApiProperty({
    example: '08:30',
    description: 'Hora de apertura en formato HH:mm (24 horas)',
    pattern: '^([01]\\d|2[0-3]):([0-5]\\d)$',
  })
  @IsNotEmpty()
  @Matches(/^([01]\d|2[0-3]):([0-5]\d)$/, {
    message: 'open_time debe tener el formato HH:mm (24 horas)',
  })
  open_time!: string;

  @ApiProperty({
    example: '18:30',
    description: 'Hora de cierre en formato HH:mm (24 horas)',
    pattern: '^([01]\\d|2[0-3]):([0-5]\\d)$',
  })
  @IsNotEmpty()
  @Matches(/^([01]\d|2[0-3]):([0-5]\d)$/, {
    message: 'close_time debe tener el formato HH:mm (24 horas)',
  })
  close_time!: string;
}
