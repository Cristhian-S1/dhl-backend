/* eslint-disable prettier/prettier */
import { ApiProperty } from '@nestjs/swagger'; 
import { IsEmail, IsString, MinLength, IsPhoneNumber} from 'class-validator';

export class CreateCourierDto {
  @ApiProperty({
    description: 'El email del repartidor, debe ser único y válido',
    example: 'mario.gomez@deliveries.com',  
  })
  @IsEmail()
  email!: string;

  @ApiProperty({
    description: 'El primer nombre del repartidor',
    example: 'Mario',  
  })
  @IsString()
  firstName!: string;

  @ApiProperty({
    description: 'El apellido del repartidor',
    example: 'Gómez', 
  })
  @IsString()
  lastName!: string;

  @ApiProperty({
    description: 'La contraseña del repartidor, debe tener al menos 6 caracteres',
    example: 'strongPassword123',  
  })
  @IsString()
  @MinLength(6)
  password!: string;

  @ApiProperty({
    description: 'El número de teléfono del repartidor',
    example: '+9876543210',  
  })

  @IsPhoneNumber()
  @IsString()
  phone!: string;
}
