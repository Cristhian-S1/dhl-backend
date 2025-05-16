import { IsInt, IsEnum, IsOptional, IsDate } from 'class-validator';

export class CreatePackageListAssignmentDto {
  @IsEnum(['creado', 'en progreso', 'terminado'])
  status!: 'creado' | 'en progreso' | 'terminado';

  @IsInt()
  couriers_id!: number;

  @IsInt()
  van_id!: number;

  @IsOptional()
  @IsDate()
  assigned_at?: Date;  // opcional, para que puedas usarlo si quieres, o eliminarlo y setear en backend
}
