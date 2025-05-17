import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsDate,
  IsIn,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
} from 'class-validator';

export class updateHistoryPkgDto {
  @ApiPropertyOptional({ type: String, format: 'date-time' })
  @IsDate()
  @IsOptional()
  date?: Date; //check

  @ApiPropertyOptional({ enum: ['received', 'in transit', 'delivered', 'cancelled'] })
  @IsIn(['received', 'in transit', 'delivered', 'cancelled'])
  @IsOptional()
  status?: string; //check

  @ApiPropertyOptional({example: "El paquete se encuentra en transito hacia su destino"},)
  @IsString()
  @IsOptional()
  description?: string; //check
  
@ApiPropertyOptional({example: "3000"})
  @IsNumber()
  @IsPositive()
  @IsOptional()
  partial_cost?: number; //check
}
