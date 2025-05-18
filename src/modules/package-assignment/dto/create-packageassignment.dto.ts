import { IsInt, IsOptional, IsDate } from 'class-validator';

export class CreatePackageListAssignmentDto {
  @IsInt()
  couriers_id!: number;

  @IsInt()
  van_id!: number;

  @IsOptional()
  @IsDate()
  assigned_at?: Date;
}
