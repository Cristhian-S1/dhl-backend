import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsInt, IsOptional, IsPositive } from 'class-validator';
import {
  ASSIGNMENT_STATUS,
  AssignmentStatus,
} from 'src/common/constants/assignment.constants';

export class UpdateListAssignmentDto {
  @ApiProperty({
    example: 6,
    description: 'ID del repartidor',
    required: false,
  })
  @IsOptional()
  @IsInt()
  @IsPositive()
  courier_id?: number;

  @ApiProperty({ example: 1, description: 'ID de la van', required: false })
  @IsOptional()
  @IsInt()
  @IsPositive()
  van_id?: number;

  @ApiProperty({ example: 1, description: 'ID de la branch', required: false })
  @IsOptional()
  @IsInt()
  @IsPositive()
  branch_id?: number;

  @ApiProperty({
    example: 'in progress',
    enum: ASSIGNMENT_STATUS,
    required: false,
  })
  @IsOptional()
  @IsEnum(ASSIGNMENT_STATUS)
  status?: AssignmentStatus;

  @ApiProperty({
    example: new Date(),
    description: 'Fecha de finalización',
    required: false,
  })
  @IsOptional()
  completed_at?: Date;
}
