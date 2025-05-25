import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsBoolean,
  IsDate,
  IsInt,
  IsNotEmpty,
  IsOptional,
} from 'class-validator';

export class CreateJourneyRouteDto {
  //Clave parcial ingresada manualmente
  @ApiProperty({ example: 1, description: 'ID único del JourneyRoute' })
  @IsNotEmpty()
  @IsInt()
  journey_route_id!: number;

  //Claves compuestas de Journey
  @ApiProperty({ example: 10, description: 'FK: ID del Journey' })
  @IsNotEmpty()
  @IsInt()
  journeys_id!: number;
  @ApiProperty({ example: 1, description: 'FK: assignment_id del Journey' })
  @IsNotEmpty()
  @IsInt()
  assignment_id!: number;
  @ApiProperty({ example: 1, description: 'FK: couriers_id del Journey' })
  @IsNotEmpty()
  @IsInt()
  couriers_id!: number;
  //Fin

  //Foranea de Route
  @ApiProperty({ example: 2, description: 'FK: routes_id de la ruta asociada' })
  @IsNotEmpty()
  @IsInt()
  routes_id!: number;

  @ApiProperty({
    example: 1,
    description: 'Posicion o orden de esta ruta dentro del Journey',
  })
  @IsInt()
  position!: number;

  @ApiPropertyOptional({
    example: false,
    description: 'Si la ruta ya fue visitada',
    required: false,
  })
  @IsBoolean()
  @IsOptional()
  visited?: boolean;

  @ApiPropertyOptional({
    example: false,
    description: 'Si está activa en el plan',
    required: false,
  })
  @IsBoolean()
  @IsOptional()
  active_plan?: boolean;

  @ApiProperty({
    example: '2025-05-04T12:00:00Z',
    description: 'Fecha y hora planificada',
  })
  @IsNotEmpty()
  @IsDate()
  planned_at!: Date;
}
