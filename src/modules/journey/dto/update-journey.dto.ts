import { ApiProperty } from '@nestjs/swagger';
import { IsEnum } from 'class-validator';
import {
  JOURNEY_STATUS,
  JourneyStatus,
} from 'src/common/constants/journey.constants';

export class UpdateJourneyDto {
  @ApiProperty({
    enum: JOURNEY_STATUS,
    description: 'Nuevo estado del journey',
    example: 'completed',
  })
  @IsEnum(JOURNEY_STATUS, {
    message: `El estado debe ser uno de: ${JOURNEY_STATUS.join(', ')}`,
  })
  status!: JourneyStatus;
}
