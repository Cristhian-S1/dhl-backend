import { IsInt, IsEnum, IsOptional, IsArray} from 'class-validator';
import { Package } from 'src/database/entities/package.entity';

export class CreatePackageListAssignmentDto {
  @IsEnum(['creado', 'en progreso', 'terminado'])
  status!: string;

  @IsInt()
  couriers_id!: number;

  @IsInt()
  assigned_at!: number;

  @IsInt()
  van_id!: number;

  @IsArray()
  packages!: Package[];
}

