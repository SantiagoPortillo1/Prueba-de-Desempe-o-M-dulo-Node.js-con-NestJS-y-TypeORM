import { PartialType } from '@nestjs/swagger';
import { CreateTicketDto } from './create-ticket.dto';
import { IsEnum, IsOptional, IsUUID, IsString, IsNotEmpty, MaxLength } from 'class-validator';
import { TicketStatus, TicketPriority } from '../entities/ticket.entity';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateTicketDto extends PartialType(CreateTicketDto) {
  @ApiPropertyOptional({
    description: 'Nuevo estado del ticket',
    enum: TicketStatus,
    enumName: 'TicketStatus',
    example: TicketStatus.IN_PROGRESS,
    required: false
  })
  @IsOptional()
  @IsEnum(TicketStatus, { 
    message: `El estado debe ser uno de: ${Object.values(TicketStatus).join(', ')}` 
  })
  status?: TicketStatus;

  @ApiPropertyOptional({
    description: 'ID del técnico a asignar al ticket',
    example: '789e1234-e89b-12d3-a456-426614174002',
    format: 'uuid',
    required: false
  })
  @IsOptional()
  @IsUUID('4', { message: 'El ID del técnico debe ser un UUID válido' })
  technicianId?: string;

  @ApiPropertyOptional({
    description: 'Comentario de actualización del ticket',
    example: 'Se ha asignado un técnico al ticket',
    maxLength: 500,
    required: false
  })
  @IsOptional()
  @IsString()
  @MaxLength(500, { message: 'El comentario no puede tener más de 500 caracteres' })
  comment?: string;

  @ApiPropertyOptional({
    description: 'Nivel de prioridad actualizado',
    enum: TicketPriority,
    enumName: 'TicketPriority',
    example: TicketPriority.HIGH,
    required: false
  })
  @IsOptional()
  @IsEnum(TicketPriority, { 
    message: `La prioridad debe ser uno de: ${Object.values(TicketPriority).join(', ')}` 
  })
  priority?: TicketPriority;
}