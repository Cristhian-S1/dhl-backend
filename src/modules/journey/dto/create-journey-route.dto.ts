import { IsInt, IsPositive, Min, IsBoolean, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateJourneyRouteDto {
  @ApiProperty({ example: 1, description: 'ID del journey' })
  @IsInt()
  @IsPositive()
  journey_id!: number;

  @ApiProperty({ example: 3, description: 'ID de la ruta' })
  @IsInt()
  @IsPositive()
  route_id!: number;

  @ApiProperty({
    example: 1,
    description: 'Secuencia en el recorrido',
    minimum: 0,
  })
  @IsInt()
  @Min(0)
  sequence!: number;

  @ApiProperty({
    example: true,
    description: 'TRUE: origin→destination; FALSE: destination→origin',
    required: false,
    default: true,
  })
  @IsBoolean()
  @IsOptional()
  isForward?: boolean = true;
}
