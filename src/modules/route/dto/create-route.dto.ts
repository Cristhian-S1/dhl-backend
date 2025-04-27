import { ApiProperty, ApiResponseProperty } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty, IsNumber } from 'class-validator';
import {
  Route,
  RouteStatus,
  TrafficPattern,
  WeatherCondition,
} from 'src/database/entities/route.entity';

export class newRouteRequest {
  @ApiProperty({ example: 10, required: true })
  @IsNumber()
  @IsNotEmpty()
  distance!: number;

  @ApiProperty({ example: ['Ligero', 'moderado', 'Pesado', 'Detenido'] })
  @IsEnum(TrafficPattern, {
    message:
      'El valor traffic_pattern no se encuentra dentro de los valores esperados',
  })
  traffic_pattern!: TrafficPattern;

  @ApiProperty({
    example: ['Soleado', 'Nublado', 'Lluvioso', 'Tormenta', 'Niebla', 'Viente'],
  })
  @IsEnum(WeatherCondition, {
    message:
      'El valor weather_condition no se encuentra dentro de los valores esperados',
  })
  weather_condition!: WeatherCondition;

  @ApiProperty({
    example: [
      'Activa',
      'Inactiva',
      'En mantenimiento',
      'Bloqueada',
      'Planificada',
    ],
  })
  @IsEnum(RouteStatus, {
    message: 'El valor status no se encuentra dentro de los valores esperados',
  })
  status!: RouteStatus;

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
  @IsNotEmpty()
  estimated_time!: number;
}
