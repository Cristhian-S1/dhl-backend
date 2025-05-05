/* eslint-disable prettier/prettier */
import { ApiProperty } from '@nestjs/swagger';
import {
  IsIn,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsPositive,
} from 'class-validator';
import {
  TRAFFIC_PATTERNS,
  WEATHER_CONDITIONS,
  ROUTE_STATUSES,
} from 'src/common/constants/route.enums';

export class newRouteRequest {
  @ApiProperty({ example: 10, required: true })
  @IsPositive({ message: 'debe ser un mayor igual a 0' })
  @IsNumber()
  @IsNotEmpty()
  distance!: number;

  @ApiProperty({ examples: TRAFFIC_PATTERNS })
  @IsIn(TRAFFIC_PATTERNS, {
    message: `El valor traffic_pattern no se encuentra dentro de los valores esperados: ${TRAFFIC_PATTERNS.join(', ')}`,
  })
  @IsOptional()
  traffic_pattern!: string;

  @ApiProperty({ examples: WEATHER_CONDITIONS })
  @IsIn(WEATHER_CONDITIONS, {
    message: `El valor weather_condition no se encuentra dentro de los valores esperados: ${WEATHER_CONDITIONS.join(', ')}`,
  })
  @IsOptional()
  weather_condition!: string;

  @ApiProperty({ examples: ROUTE_STATUSES })
  @IsIn(ROUTE_STATUSES, {
    message: `El valor status no se encuentra dentro de los valores esperados: ${ROUTE_STATUSES.join(', ')}`,
  })
  @IsOptional()
  status?: string;

  @ApiProperty({ example: 1 })
  @IsNumber()
  @IsNotEmpty()
  startBranch!: number;

  @ApiProperty({ example: 2 })
  @IsNumber()
  @IsNotEmpty()
  endBranch!: number;

  @ApiProperty({ example: 5 })
  @IsNumber()
  @IsPositive({ message: 'debe ser un mayor igual a 0' })
  @IsNotEmpty()
  estimated_time!: number;
}
