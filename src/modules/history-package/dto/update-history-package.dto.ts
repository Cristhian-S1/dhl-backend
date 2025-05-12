import { IsDate, IsIn, IsNumber, IsPositive, IsString } from 'class-validator';

export class updateHistoryPkgDto {
  @IsDate()
  date!: Date; //check

  @IsIn(['received', 'in transit', 'delivered', 'cancelled'])
  status!: string; //check

  @IsString()
  description!: string; //check

  @IsNumber()
  @IsPositive()
  partial_cost?: number; //check
}
