/* eslint-disable prettier/prettier */
import { ApiProperty } from '@nestjs/swagger';
import {
  IsBoolean,
  IsIn,
  IsNumber,
  IsOptional,
  IsPositive,
} from 'class-validator';
import {
  TRAFFIC_PATTERNS,
  WEATHER_CONDITIONS,
  ROUTE_STATUSES,
} from 'src/common/constants/route.enums';

export class UpdateRoute {
  @ApiProperty({ example: 10 })
  @IsNumber()
  @IsPositive({ message: 'debe ser un mayor igual a 0' })
  @IsOptional()
  distance!: number;

  @ApiProperty({ examples: TRAFFIC_PATTERNS })
  @IsIn(TRAFFIC_PATTERNS, {
    message: 'El valor traffic_pattern no es válido',
  })
  @IsOptional()
  traffic_pattern!: string;

  @ApiProperty({ examples: WEATHER_CONDITIONS })
  @IsIn(WEATHER_CONDITIONS, {
    message: 'El valor weather_condition no es válido',
  })
  @IsOptional()
  weather_condition!: string;

  @ApiProperty({ examples: ROUTE_STATUSES })
  @IsIn(ROUTE_STATUSES, {
    message: 'El valor status no es válido',
  })
  @IsOptional()
  status!: string;

  @ApiProperty({ example: 1 })
  @IsNumber()
  @IsPositive()
  @IsOptional()
  startBranch!: number;

  @ApiProperty({ example: 2 })
  @IsNumber()
  @IsPositive()
  @IsOptional()
  endBranch!: number;

  @ApiProperty({ example: 5 })
  @IsNumber()
  @IsOptional()
  @IsPositive({ message: 'debe ser un mayor igual a 0' })
  estimated_time!: number;

  @ApiProperty({ example: 'true', required: false })
  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}
