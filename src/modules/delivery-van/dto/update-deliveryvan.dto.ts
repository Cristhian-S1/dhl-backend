import { IsString, IsInt, IsOptional, IsBoolean, IsPositive, Min, Max } from 'class-validator';

export class UpdateDeliveryVanDTO {

  @IsOptional()
  @IsString({ message: 'license_plate debe ser una cadena de texto válida' })
  license_plate?: string;

  @IsOptional()
  @IsInt({ message: 'capacity_kg debe ser un número entero' })
  @IsPositive({ message: 'capacity_kg debe ser un número positivo' })
  @Min(6, { message: 'volume_capacity_m3 debe ser al menos 6 m³' })
  @Max(20, { message: 'volume_capacity_m3 no puede superar los 20 m³' })
  capacity_kg?: number;

  @IsOptional()
  @IsInt({ message: 'volume_capacity_m3 debe ser un número entero' })
  @Min(500, { message: 'capacity_kg debe ser al menos 500 kg' })
  @Max(2000, { message: 'capacity_kg no puede superar los 2000 kg' })
  @IsPositive({ message: 'volume_capacity_m3 debe ser un número positivo' })
  volume_capacity_m3?: number;

  @IsOptional()
  @IsBoolean({ message: 'isInUse debe ser verdadero o falso' })
  isInUse?: boolean; 

  @IsOptional()
  @IsInt({ message: 'branches_id debe ser un número entero' })
  branches_id?: number;
}
