import {
  IsEmail,
  IsNotEmpty,
  IsPhoneNumber,
  IsString,
  MinLength,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateCourierDto {
  @ApiProperty({
    example: 'correo@ejemplo.com',
    description: 'Correo electrónico único del repartidor',
  })
  @IsEmail()
  @IsNotEmpty()
  email!: string;

  @ApiProperty({
    example: 'contrasena123',
    minLength: 6,
    description: 'Contraseña con mínimo 6 caracteres',
  })
  @IsString()
  @MinLength(6)
  @IsNotEmpty()
  password!: string;

  @ApiProperty({
    example: 'Juan',
    description: 'Nombre del repartidor',
  })
  @IsString()
  @IsNotEmpty()
  firstName!: string;

  @ApiProperty({
    example: 'Pérez',
    description: 'Apellido del repartidor',
  })
  @IsString()
  @IsNotEmpty()
  lastName!: string;

  @ApiProperty({
    example: '+56992682394',
    description: 'Número de teléfono del repartidor en formato internacional',
  })
  @IsPhoneNumber()
  @IsNotEmpty()
  phone!: string;
}
