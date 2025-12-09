import { IsNotEmpty, IsString, IsUUID, IsEnum, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { TicketPriority } from '../entities/ticket.entity';

export class CreateTicketDto {
  @ApiProperty({
    description: 'Título breve que resume el problema',
    example: 'Error al iniciar sesión en la plataforma',
    minLength: 5,
    maxLength: 100
  })
  @IsNotEmpty({ message: 'El título es obligatorio' })
  @IsString()
  title: string;

  @ApiProperty({
    description: 'Descripción detallada de la incidencia',
    example: 'Al intentar iniciar sesión con credenciales válidas, el sistema muestra el error "Usuario no encontrado"',
    minLength: 10
  })
  @IsNotEmpty({ message: 'La descripción es obligatoria' })
  @IsString()
  description: string;

  @ApiPropertyOptional({
    description: 'Nivel de prioridad del ticket',
    enum: TicketPriority,
    enumName: 'TicketPriority',
    default: TicketPriority.MEDIUM,
    example: TicketPriority.HIGH
  })
  @IsOptional()
  @IsEnum(TicketPriority, { message: 'La prioridad debe ser uno de: low, medium, high' })
  priority?: TicketPriority = TicketPriority.MEDIUM;

  @ApiProperty({
    description: 'ID único del cliente que reporta el ticket',
    example: '123e4567-e89b-12d3-a456-426614174000',
    format: 'uuid'
  })
  @IsNotEmpty({ message: 'El ID del cliente es obligatorio' })
  @IsUUID('4', { message: 'El ID del cliente debe ser un UUID válido' })
  clientId: string;

  @ApiProperty({
    description: 'ID de la categoría a la que pertenece el ticket',
    example: '456f7890-e89b-12d3-a456-426614174001',
    format: 'uuid'
  })
  @IsNotEmpty({ message: 'La categoría es obligatoria' })
  @IsUUID('4', { message: 'El ID de la categoría debe ser un UUID válido' })
  categoryId: string;
}