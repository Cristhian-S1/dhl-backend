import { IsInt, IsEnum, IsArray, IsOptional, IsDate ,IsString } from 'class-validator';

export class CreatePackageListAssignmentDto {
  @IsEnum(['creado', 'en progreso', 'terminado'])
  status!: 'creado' | 'en progreso' | 'terminado';

  @IsInt()
  couriers_id!: number;

  @IsInt()
  van_id!: number;

  @IsArray()
  @IsOptional()
  @IsString({ each: true })
  packages!: string[];

  @IsDate()
  @IsOptional() 
  assigned_at!: Date;
}