import { IsEnum, IsOptional, IsInt, IsArray, IsString } from 'class-validator';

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

  @IsArray()
  @IsOptional()
  @IsString({ each: true })
  packages?: string[];
  
}

