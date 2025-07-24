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
    example: 'courier@dhl.com',
    description: 'Email único para el repartidor',
    format: 'email',
  })
  @IsEmail()
  @IsNotEmpty()
  email!: string;

  @ApiProperty({
    example: 'SecurePass123',
    description: 'Contraseña con mínimo 6 caracteres',
    minLength: 6,
  })
  @IsString()
  @MinLength(6)
  @IsNotEmpty()
  password!: string;

  @ApiProperty({
    example: 'Carlos',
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
    example: '+593991234567',
    description: 'Número de teléfono con código de país',
    format: 'phone',
  })
  @IsPhoneNumber()
  @IsNotEmpty()
  phone!: string;
}
