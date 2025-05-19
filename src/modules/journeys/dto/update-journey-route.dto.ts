import { PartialType } from '@nestjs/mapped-types';
import { CreateJourneyRouteDto } from './create-journey-route.dto';
import { IsBoolean, IsOptional } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateJourneyRouteDto extends PartialType(CreateJourneyRouteDto) {
  @ApiPropertyOptional({
    example: true,
    description: 'Marcar esta ruta como visitada (true) o no visitada (false).',
  })
  @IsOptional()
  @IsBoolean()
  visited?: boolean;

  @ApiPropertyOptional({
    example: false,
    description:
      'Activar (true) o desactivar (false) esta ruta en el plan de viaje.',
  })
  @IsOptional()
  @IsBoolean()
  active_plan?: boolean;
}
