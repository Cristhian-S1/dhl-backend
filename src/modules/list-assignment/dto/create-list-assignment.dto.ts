import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsPositive } from 'class-validator';

export class CreateListAssignmentDto {
  @ApiProperty({ example: 1, description: 'ID del repartidor (courier)' })
  @IsInt()
  @IsPositive()
  courier_id!: number;

  @ApiProperty({ example: 2, description: 'ID de la van asignada' })
  @IsInt()
  @IsPositive()
  van_id!: number;

  @ApiProperty({
    example: 3,
    description: 'ID de la sucursal (branch) de origen',
  })
  @IsInt()
  @IsPositive()
  branch_id!: number;
}
