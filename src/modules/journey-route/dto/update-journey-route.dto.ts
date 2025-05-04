import { PartialType } from '@nestjs/mapped-types';
import { CreateJourneyRouteDto } from './create-journey-route.dto';
import { IsBoolean, IsOptional } from 'class-validator';

export class UpdateJourneyRouteDto extends PartialType(CreateJourneyRouteDto) {
  @IsOptional()
  @IsBoolean()
  visited?: boolean;

  @IsOptional()
  @IsBoolean()
  active_plan?: boolean;
}
