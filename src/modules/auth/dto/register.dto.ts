import {
  IsEmail,
  IsNotEmpty,
  MinLength,
  IsOptional,
  IsIn,
} from 'class-validator';

export class RegisterDto {
  @IsEmail()
  email!: string;

  @IsNotEmpty()
  @MinLength(6)
  password!: string;

  @IsNotEmpty()
  firstName!: string;

  @IsNotEmpty()
  lastName!: string;

  @IsNotEmpty()
  phone!: string;

  @IsOptional() // Esto hace que sea opcional
  @IsIn(['client', 'courier', 'admin']) // Solo valores válidos
  role?: string; // Si no se pasa, se asigna 'client' por defecto en la entidad
}
