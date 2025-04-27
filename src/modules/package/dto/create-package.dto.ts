// dto/create-package.dto.ts
import { IsInt, IsOptional } from 'class-validator';

export class CreatePackageDto {
  @IsInt()
  weight!: number;

  @IsInt()
  height!: number;

  @IsInt()
  length!: number;

  @IsInt()
  width!: number;

  @IsInt()
  sender_id!: number;

  @IsInt()
  receiveuser_id!: number;

  @IsInt()
  endbranches_id!: number;

  @IsInt()
  startsbranches_id!: number;

  @IsOptional()
  @IsInt()
  assignment_id?: number;
}
