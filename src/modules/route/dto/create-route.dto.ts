import {
  IsInt,
  IsPositive,
  IsString,
  IsNumber,
  Matches,
  IsIn,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import {
  RouteTraffic,
  RouteWeather,
  TRAFFIC_PATTERNS,
  WEATHER_CONDITIONS,
} from 'src/common/constants/route.constants';

export class CreateRouteDto {
  @ApiProperty({ example: 1, description: 'ID de la sucursal de origen' })
  @IsInt()
  origin_id!: number;

  @ApiProperty({ example: 2, description: 'ID de la sucursal de destino' })
  @IsInt()
  destination_id!: number;

  @ApiProperty({
    enum: TRAFFIC_PATTERNS,
    example: 'moderado',
    description: 'Patrón de tráfico actual en la ruta',
  })
  @IsIn(TRAFFIC_PATTERNS)
  traffic_pattern!: RouteTraffic;

  @ApiProperty({
    enum: WEATHER_CONDITIONS,
    example: 'soleado',
    description: 'Condiciones climáticas actuales en la ruta',
  })
  @IsIn(WEATHER_CONDITIONS)
  weather_condition!: RouteWeather;

  @ApiProperty({
    example: 15.3,
    description: 'Distancia de la ruta en kilómetros',
  })
  @IsNumber()
  @IsPositive()
  distance_km!: number;

  @ApiProperty({
    example: '01:15:00',
    description: 'Tiempo estimado de recorrido en formato HH:mm:ss',
    pattern: '^([0-1]\\d|2[0-3]):([0-5]\\d):([0-5]\\d)$',
  })
  @IsString()
  @Matches(/^([0-1]\d|2[0-3]):([0-5]\d):([0-5]\d)$/, {
    message: 'estimed_time debe estar en formato HH:mm:ss',
  })
  estimed_time!: string;
}
