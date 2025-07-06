import { IsBoolean, IsDateString, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateVisitedDto {
  @ApiProperty({ example: true })
  @IsBoolean()
  visited!: boolean;
}
