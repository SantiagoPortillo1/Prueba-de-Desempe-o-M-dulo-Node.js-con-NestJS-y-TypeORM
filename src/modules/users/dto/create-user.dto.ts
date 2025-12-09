import { IsEmail, IsEnum, IsNotEmpty, IsOptional, IsString, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { UserRole } from '../entities/user.entity';

export class CreateUserDto {
  @ApiProperty({ example: 'Santiago Portillo' })
  @IsNotEmpty()
  @IsString()
  name: string;

  @ApiProperty({ example: 'santiagoportillo@gmail.com' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: '123456', minLength: 6 })
  @IsNotEmpty()
  @MinLength(6, { message: 'La contraseña debe tener al menos 6 caracteres' })
  password: string;

  @ApiProperty({ enum: UserRole, default: UserRole.CLIENT })
  @IsEnum(UserRole)
  role: UserRole;

  // --- Campos opcionales según el rol ---

  @ApiProperty({ description: 'Solo si es Cliente: Nombre de la empresa', required: false })
  @IsOptional()
  @IsString()
  company?: string; // Para Cliente

  @ApiProperty({ description: 'Solo si es Técnico: Especialidad', required: false })
  @IsOptional()
  @IsString()
  specialty?: string; // Para Técnico
}