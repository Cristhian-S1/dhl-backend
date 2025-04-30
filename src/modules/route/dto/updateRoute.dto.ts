import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsNumber, IsOptional, IsPositive } from 'class-validator';
import {
  RouteStatus,
  TrafficPattern,
  WeatherCondition,
} from 'src/database/entities/route.entity';

export class UpdateRoute {
  @ApiProperty({ example: 10, required: true })
  @IsNumber()
  @IsPositive({ message: 'debe ser un mayor igual a 0' })
  @IsOptional()
  distance!: number;

  @ApiProperty({
    examples: ['Ligero', 'moderado', 'Pesado', 'Detenido', 'empty'],
  })
  @IsEnum(TrafficPattern, {
    message:
      'El valor traffic_pattern no se encuentra dentro de los valores esperados',
  })
  @IsOptional()
  traffic_pattern!: TrafficPattern;

  @ApiProperty({
    example: ['Soleado, Nublado, Lluvioso, Tormenta, Niebla, Viente'],
  })
  @IsEnum(WeatherCondition, {
    message:
      'El valor weather_condition no se encuentra dentro de los valores esperados',
  })
  @IsOptional()
  weather_condition!: WeatherCondition;

  @IsEnum(RouteStatus, {
    message: 'El valor status no se encuentra dentro de los valores esperados',
  })
  @IsOptional()
  status!: RouteStatus;

  @ApiProperty({ example: "Sucursal con id '1' " })
  @IsNumber()
  @IsPositive()
  @IsOptional()
  startBranch!: number;

  @ApiProperty({ example: "Sucursal con id '2' " })
  @IsNumber()
  @IsPositive()
  @IsOptional()
  endBranch!: number;

  @ApiProperty({ example: 5 })
  @IsNumber()
  @IsOptional()
  @IsPositive({ message: 'debe ser un mayor igual a 0' })
  estimated_time!: number;
}
