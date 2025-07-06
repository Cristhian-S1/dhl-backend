import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, Matches } from 'class-validator';

export class UpdateBranchDto {
  @ApiPropertyOptional({
    example: 'Sucursal Norte',
    description: 'Nombre de la sucursal',
  })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({
    example: 'Calle Reforma 456',
    description: 'Dirección física de la sucursal',
  })
  @IsOptional()
  @IsString()
  address?: string;

  @ApiPropertyOptional({
    example: 'México',
    description: 'País donde se ubica la sucursal',
  })
  @IsOptional()
  @IsString()
  country?: string;

  @ApiPropertyOptional({
    example: '09:00',
    description: 'Hora de apertura en formato HH:mm (24 horas)',
  })
  @IsOptional()
  @Matches(/^([01]\d|2[0-3]):([0-5]\d)$/, {
    message: 'open_time debe tener el formato HH:mm (24 horas)',
  })
  open_time?: string;

  @ApiPropertyOptional({
    example: '17:00',
    description: 'Hora de cierre en formato HH:mm (24 horas)',
  })
  @IsOptional()
  @Matches(/^([01]\d|2[0-3]):([0-5]\d)$/, {
    message: 'close_time debe tener el formato HH:mm (24 horas)',
  })
  close_time?: string;
}
