import { ApiProperty, ApiResponseProperty } from '@nestjs/swagger';
import {
  IsIn,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsPositive,
} from 'class-validator';
import {
  Route,
  RouteStatus,
  TrafficPattern,
  WeatherCondition,
} from 'src/database/entities/route.entity';

export class newRouteRequest {
  @ApiProperty({ example: 10, required: true })
  @IsPositive({ message: 'debe ser un mayor igual a 0' })
  @IsNumber()
  @IsNotEmpty()
  distance!: number;

  @ApiProperty({ example: ['Ligero', 'moderado', 'Pesado', 'Detenido'] })
  @IsIn(['Ligero', 'moderado', 'Pesado', 'Detenido'], {
    message:
      'El valor traffic_pattern no se encuentra dentro de los valores esperados',
  })
  @IsOptional()
  traffic_pattern!: string;

  @ApiProperty({
    example: ['Soleado', 'Nublado', 'Lluvioso', 'Tormenta', 'Niebla', 'Viento'],
  })
  @IsIn(['Soleado', 'Nublado', 'Lluvioso', 'Tormenta', 'Niebla', 'Viente'], {
    message:
      'El valor weather_condition no se encuentra dentro de los valores esperados',
  })
  @IsOptional()
  weather_condition!: string;

  @ApiProperty({
    example: [
      'Activa',
      'Inactiva',
      'En mantenimiento',
      'Bloqueada',
      'Planificada',
    ],
  })
  @IsIn(
    ['Activa', 'Inactiva', 'En mantenimiento', 'Bloqueada', 'Planificada'],
    {
      message:
        'El valor status no se encuentra dentro de los valores esperados',
    },
  )
  @IsOptional()
  status?: string;

  @ApiProperty({ example: "Sucursal con id '1' " })
  @IsNumber()
  @IsNotEmpty()
  startBranch!: number;

  @ApiProperty({ example: "Sucursal con id '2' " })
  @IsNumber()
  @IsNotEmpty()
  endBranch!: number;

  @ApiProperty({ example: 5 })
  @IsNumber()
  @IsPositive({ message: 'debe ser un mayor igual a 0' })
  @IsNotEmpty()
  estimated_time!: number;
}
