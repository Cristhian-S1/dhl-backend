import { IsString, IsInt, IsPositive, Min, Max, IsOptional } from 'class-validator';

export class CreateDeliveryVanDTO {
  @IsString()
  license_plate!: string;

  @IsInt()
  @IsPositive({ message: 'volume_capacity_m3 debe ser un número positivo' })
  @Min(500, { message: 'capacity_kg debe ser al menos 500 kg' })
  @Max(2000, { message: 'capacity_kg no puede superar los 2000 kg' })
  capacity_kg!: number;

  @IsInt()
  @Min(6, { message: 'volume_capacity_m3 debe ser al menos 6 m³' })
  @Max(20, { message: 'volume_capacity_m3 no puede superar los 20 m³' })
  volume_capacity_m3!: number;

  @IsOptional()
  @IsInt()
  branches_id!: number | null;;

}
