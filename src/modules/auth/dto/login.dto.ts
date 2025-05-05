/* eslint-disable prettier/prettier */
import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty } from 'class-validator';

export class LoginDto {
  @ApiProperty({
    description:
      'El email del usuario que se quiere registrar o autenticar. Debe ser un email válido.',
    example: 'juan.perez@example.com',
    type: String,
  })
  @IsEmail()
  email!: string;

  @ApiProperty({
    description:
      'La contraseña del usuario. No puede estar vacía y debe ser al menos de 6 caracteres.',
    example: '12345678',
    type: String,
  })
  @IsNotEmpty()
  password!: string;
}
