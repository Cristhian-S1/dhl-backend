/* eslint-disable prettier/prettier */
import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, Matches } from 'class-validator';
export class CreateBranchDto {
  @ApiProperty({ example: 'Sucursal Norte', required: true })
  @IsNotEmpty()
  @IsString()
  name!: string;

  @ApiProperty({ example: 'Calle 123', required: true })
  @IsNotEmpty()
  @IsString()
  address!: string;

  @ApiProperty({ example: 'Chile', required: true })
  @IsNotEmpty()
  @IsString()
  country!: string;

  @ApiProperty({ example: '09:00', required: true })
  @IsNotEmpty()
  @IsString()
  @Matches(/^([01]\d|2[0-3]):([0-5]\d)(:[0-5]\d)?$/, {
    message: 'Aca puedo escribir mensajes, formato invalido',
  })
  open_time!: string;

  @ApiProperty({ example: '20:00', required: true })
  @IsNotEmpty()
  @IsString()
  @Matches(/^([01]\d|2[0-3]):([0-5]\d)(:[0-5]\d)?$/, {
    message: 'Aca puedo escribir mensajes, formato invalido',
  })
  close_time!: string;
}
