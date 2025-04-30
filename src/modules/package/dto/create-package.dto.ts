import { IsInt, IsOptional, IsPositive } from 'class-validator';

export class CreatePackageDto {
  @IsInt()
  @IsPositive({ message: 'El peso debe ser un número positivo.' })
  weight!: number;

  @IsInt()
  @IsPositive({ message: 'La altura debe ser un número positivo.' })
  height!: number;

  @IsInt()
  @IsPositive({ message: 'La longitud debe ser un número positivo.' })
  length!: number;

  @IsInt()
  @IsPositive({ message: 'El ancho debe ser un número positivo.' })
  width!: number;

  @IsOptional()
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
