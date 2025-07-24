import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString, IsPhoneNumber } from 'class-validator';

export class UpdateUserDto {
  @ApiProperty({
    required: false,
    example: 'María',
    description: 'Nuevo nombre del usuario',
  })
  @IsOptional()
  @IsString()
  firstName?: string;

  @ApiProperty({
    required: false,
    example: 'González',
    description: 'Nuevo apellido del usuario',
  })
  @IsOptional()
  @IsString()
  lastName?: string;

  @ApiProperty({
    required: false,
    example: '+593987654321',
    description: 'Nuevo número de teléfono en formato internacional',
  })
  @IsOptional()
  @IsPhoneNumber()
  phone?: string;
}
