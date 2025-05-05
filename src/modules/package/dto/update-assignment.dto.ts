/* eslint-disable prettier/prettier */
import { IsInt, IsOptional } from 'class-validator';

export class UpdateAssignmentDto {
  @IsInt()
  @IsOptional()
  assignment_id?: number | null;
}
