import {
  IsDate,
  IsIn,
  IsNotEmpty,
  IsNumber,
  IsPositive,
  IsString,
} from 'class-validator';
import { Column } from 'typeorm';

export class newHistoryPackageDto {
  @IsNumber()
  @IsNotEmpty()
  branches_id!: number;

  @IsNotEmpty()
  @IsString()
  tracking_number!: string;

  @IsDate()
  date!: Date; //check

  @IsIn(['received', 'in transit', 'delivered', 'cancelled'])
  status!: string; //check

  @IsString()
  @IsNotEmpty()
  description!: string; //check

  @IsNumber()
  @IsNotEmpty()
  @IsPositive()
  partial_cost?: number; //check
}
