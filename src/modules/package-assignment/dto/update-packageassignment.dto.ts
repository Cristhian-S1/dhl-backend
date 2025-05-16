import { IsEnum, IsOptional, IsInt } from 'class-validator';

export class UpdatePackageListAssignmentDto {
  @IsEnum(['creado', 'en progreso', 'terminado'])
  @IsOptional()
  status?: 'creado' | 'en progreso' | 'terminado';

  @IsInt()
  @IsOptional()
  couriers_id?: number;

  @IsInt()
  @IsOptional()
  van_id?: number;
}
