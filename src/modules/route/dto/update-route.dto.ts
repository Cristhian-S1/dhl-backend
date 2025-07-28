import { PartialType } from '@nestjs/mapped-types';
import { CreateRouteDto } from './create-route.dto';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  ROUTE_STATUS,
  RouteStatus,
  RouteTraffic,
  RouteWeather,
  TRAFFIC_PATTERNS,
  WEATHER_CONDITIONS,
} from 'src/common/constants/route.constants';
import { IsIn, IsOptional, IsString, Matches } from 'class-validator';

export class UpdateRouteDto extends PartialType(CreateRouteDto) {
  @ApiPropertyOptional({
    example: 1,
    description: 'Nuevo ID de la sucursal de origen',
  })
  origin_id?: number;

  @ApiPropertyOptional({
    example: 2,
    description: 'Nuevo ID de la sucursal de destino',
  })
  destination_id?: number;

  @ApiPropertyOptional({
    enum: ROUTE_STATUS,
    example: 'active',
    description: 'Nuevo estado de la ruta',
  })
  @IsOptional()
  @IsIn(ROUTE_STATUS)
  status?: RouteStatus;

  @ApiPropertyOptional({
    enum: TRAFFIC_PATTERNS,
    example: 'pesado',
    description: 'Nuevo patrón de tráfico',
  })
  @IsOptional()
  @IsIn(TRAFFIC_PATTERNS)
  traffic_pattern?: RouteTraffic;

  @ApiPropertyOptional({
    enum: WEATHER_CONDITIONS,
    example: 'lluvioso',
    description: 'Nuevas condiciones climáticas',
  })
  @IsOptional()
  @IsIn(WEATHER_CONDITIONS)
  weather_condition?: RouteWeather;

  @ApiPropertyOptional({ example: 18.2, description: 'Nueva distancia en km' })
  distance_km?: number;

  @ApiProperty({
    example: '00:25:00',
    description: 'Tiempo estimado de recorrido en formato HH:mm:ss',
  })
  @IsString()
  @Matches(/^([0-1]\d|2[0-3]):([0-5]\d):([0-5]\d)$/, {
    message: 'estimed_time debe estar en formato HH:mm:ss',
  })
  estimed_time?: string;
}
