import { PartialType } from '@nestjs/mapped-types';
import { CreateCourierDto } from './create-courier.dto';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateCourierDto extends PartialType(CreateCourierDto) {
  @ApiPropertyOptional({
    example: 'nuevaContrasena1234',
    description: 'Nueva contraseña del repartidor (opcional)',
  })
  password?: string;

  @ApiPropertyOptional({
    example: 'Carlos',
    description: 'Nuevo nombre del repartidor (opcional)',
  })
  firstName?: string;

  @ApiPropertyOptional({
    example: 'Ramírez',
    description: 'Nuevo apellido del repartidor (opcional)',
  })
  lastName?: string;

  @ApiPropertyOptional({
    example: '+521112223344',
    description: 'Nuevo número de teléfono (opcional)',
  })
  phone?: string;
}
