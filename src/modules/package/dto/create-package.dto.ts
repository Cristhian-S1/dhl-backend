import { IsInt, IsOptional, IsPositive } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreatePackageDto {
  @ApiProperty({ description: 'Peso del paquete en gramos', example: 1200 })
  @IsInt()
  @IsPositive({ message: 'El peso debe ser un número positivo.' })
  weight!: number;

  @ApiProperty({
    description: 'Altura del paquete en centímetros',
    example: 30,
  })
  @IsInt()
  @IsPositive({ message: 'La altura debe ser un número positivo.' })
  height!: number;

  @ApiProperty({
    description: 'Longitud del paquete en centímetros',
    example: 40,
  })
  @IsInt()
  @IsPositive({ message: 'La longitud debe ser un número positivo.' })
  length!: number;

  @ApiProperty({ description: 'Ancho del paquete en centímetros', example: 25 })
  @IsInt()
  @IsPositive({ message: 'El ancho debe ser un número positivo.' })
  width!: number;

  @ApiPropertyOptional({
    description: 'ID del remitente (cliente)',
    example: 1,
  })
  @IsOptional()
  @IsInt()
  sender_id!: number;

  @ApiProperty({
    description: 'ID del usuario que recibirá el paquete',
    example: 2,
  })
  @IsInt()
  receiveuser_id!: number;

  @ApiProperty({ description: 'ID de la sucursal de destino', example: 3 })
  @IsInt()
  endbranches_id!: number;

  @ApiProperty({ description: 'ID de la sucursal de origen', example: 4 })
  @IsInt()
  startsbranches_id!: number;

  @ApiPropertyOptional({
    description: 'ID de la asignación de entrega',
    example: 5,
  })
  @IsOptional()
  @IsInt()
  assignment_id?: number;
}
