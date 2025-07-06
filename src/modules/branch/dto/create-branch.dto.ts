import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, Matches } from 'class-validator';

export class CreateBranchDto {
  @ApiProperty({
    example: 'Sucursal Central',
    description: 'Nombre de la sucursal',
  })
  @IsNotEmpty()
  @IsString()
  name!: string;

  @ApiProperty({
    example: 'Av. Siempre Viva 123',
    description: 'Dirección física de la sucursal',
  })
  @IsNotEmpty()
  @IsString()
  address!: string;

  @ApiProperty({
    example: 'México',
    description: 'País donde se ubica la sucursal',
  })
  @IsNotEmpty()
  @IsString()
  country!: string;

  @ApiProperty({
    example: '08:00',
    description: 'Hora de apertura en formato HH:mm (24 horas)',
  })
  @IsNotEmpty()
  @Matches(/^([01]\d|2[0-3]):([0-5]\d)$/, {
    message: 'open_time debe tener el formato HH:mm (24 horas)',
  })
  open_time!: string;

  @ApiProperty({
    example: '18:00',
    description: 'Hora de cierre en formato HH:mm (24 horas)',
  })
  @IsNotEmpty()
  @Matches(/^([01]\d|2[0-3]):([0-5]\d)$/, {
    message: 'close_time debe tener el formato HH:mm (24 horas)',
  })
  close_time!: string;
}
