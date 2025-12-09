import { Controller, Post, Body, Patch, Param, Get, Query, ParseUUIDPipe, NotFoundException, UseGuards, Delete} from '@nestjs/common';
import { 
  ApiTags, 
  ApiOperation, 
  ApiBearerAuth,
  ApiParam,
  ApiBody,
  ApiCreatedResponse,
  ApiBadRequestResponse,
  ApiNotFoundResponse,
  ApiForbiddenResponse,
  ApiQuery,
  ApiOkResponse
} from '@nestjs/swagger';
import { TicketsService } from './tickets.service';
import { CreateTicketDto } from './dto/create-ticket.dto';
import { UpdateTicketDto } from './dto/update-ticket.dto';
import { Ticket } from './entities/ticket.entity';
import { TicketStatus, TicketPriority } from './entities/ticket.entity';


@ApiTags('Tickets')
@ApiBearerAuth('JWT-auth')
@Controller('tickets')
export class TicketsController {
  constructor(private readonly ticketsService: TicketsService) {}

  @Post()
  @ApiOperation({ 
    summary: 'Crear un nuevo ticket',
    description: 'Crea un nuevo ticket de soporte técnico con la información proporcionada.'
  })
  @ApiCreatedResponse({ 
    description: 'El ticket ha sido creado exitosamente',
    type: Ticket
  })
  @ApiBadRequestResponse({ 
    description: 'Datos inválidos o faltantes',
    schema: {
      example: {
        statusCode: 400,
        message: ['El título es obligatorio', 'El ID del cliente debe ser un UUID válido'],
        error: 'Bad Request'
      }
    }
  })
  @ApiForbiddenResponse({ 
    description: 'No autorizado',
    schema: {
      example: {
        statusCode: 403,
        message: 'No tiene permiso para realizar esta acción',
        error: 'Forbidden'
      }
    }
  })
  @ApiBody({ 
    type: CreateTicketDto,
    description: 'Datos del ticket a crear',
    examples: {
      basic: {
        summary: 'Ejemplo básico',
        value: {
          title: 'Error al iniciar sesión',
          description: 'No puedo iniciar sesión en la plataforma',
          clientId: '550e8400-e29b-41d4-a716-446655440000',
          categoryId: '550e8400-e29b-41d4-a716-446655440001',
          priority: 'high'
        }
      }
    }
  })
  async create(@Body() createTicketDto: CreateTicketDto) {
    return this.ticketsService.create(createTicketDto);
  }

  @Get()
  @ApiOperation({ 
    summary: 'Obtener todos los tickets',
    description: 'Obtiene una lista de tickets con opción de filtrado.'
  })
  @ApiQuery({
    name: 'status',
    required: false,
    enum: Object.values(TicketStatus),
    description: 'Filtrar por estado del ticket'
  })
  @ApiQuery({
    name: 'priority',
    required: false,
    enum: Object.values(TicketPriority),
    description: 'Filtrar por prioridad del ticket'
  })
  @ApiQuery({
    name: 'technicianId',
    required: false,
    type: String,
    description: 'Filtrar por ID del técnico asignado'
  })
  @ApiQuery({
    name: 'clientId',
    required: false,
    type: String,
    description: 'Filtrar por ID del cliente'
  })
  @ApiOkResponse({
    description: 'Lista de tickets obtenida exitosamente',
    type: [Ticket]
  })
  async findAll(
    @Query('status') status?: TicketStatus,
    @Query('priority') priority?: TicketPriority,
    @Query('technicianId') technicianId?: string,
    @Query('clientId') clientId?: string,
  ) {
    return this.ticketsService.findAll({ status, priority, technicianId, clientId });
  }

  @Get(':id')
  @ApiOperation({ 
    summary: 'Obtener un ticket por ID',
    description: 'Obtiene los detalles de un ticket específico por su ID.'
  })
  @ApiParam({
    name: 'id',
    description: 'ID único del ticket (UUID)',
    example: '123e4567-e89b-12d3-a456-426614174000',
    type: 'string',
    format: 'uuid'
  })
  @ApiOkResponse({
    description: 'Ticket encontrado',
    type: Ticket
  })
  @ApiNotFoundResponse({ 
    description: 'Ticket no encontrado',
    schema: {
      example: {
        statusCode: 404,
        message: 'El ticket con ID 123e4567-e89b-12d3-a456-426614174000 no existe',
        error: 'Not Found'
      }
    }
  })
  async findOne(@Param('id', ParseUUIDPipe) id: string) {
    const ticket = await this.ticketsService.findOne(id);
    if (!ticket) {
      throw new NotFoundException(`Ticket con ID ${id} no encontrado`);
    }
    return ticket;
  }

  @Patch(':id')
  @ApiOperation({ 
    summary: 'Actualizar un ticket',
    description: 'Actualiza el estado, asigna un técnico o modifica la prioridad de un ticket.'
  })
  @ApiParam({
    name: 'id',
    description: 'ID único del ticket (UUID)',
    example: '123e4567-e89b-12d3-a456-426614174000',
    type: 'string',
    format: 'uuid'
  })
  @ApiOkResponse({ 
    description: 'Ticket actualizado exitosamente',
    type: Ticket
  })
  @ApiBadRequestResponse({ 
    description: 'Solicitud inválida',
    schema: {
      example: {
        statusCode: 400,
        message: 'No es posible cambiar el estado de open a closed directamente',
        error: 'Bad Request'
      }
    }
  })
  @ApiNotFoundResponse({ 
    description: 'Ticket no encontrado',
    schema: {
      example: {
        statusCode: 404,
        message: 'El ticket con ID 123e4567-e89b-12d3-a456-426614174000 no existe',
        error: 'Not Found'
      }
    }
  })
  @ApiForbiddenResponse({ 
    description: 'No autorizado',
    schema: {
      example: {
        statusCode: 403,
        message: 'No tiene permiso para actualizar este ticket',
        error: 'Forbidden'
      }
    }
  })
  @ApiBody({ 
    type: UpdateTicketDto,
    description: 'Campos a actualizar del ticket',
    examples: {
      assignTechnician: {
        summary: 'Asignar técnico',
        value: {
          technicianId: '550e8400-e29b-41d4-a716-446655440002',
          status: 'in_progress',
          comment: 'Se asigna al técnico para revisión'
        }
      },
      updateStatus: {
        summary: 'Actualizar estado',
        value: {
          status: 'resolved',
          comment: 'El problema ha sido resuelto satisfactoriamente'
        }
      },
      changePriority: {
        summary: 'Cambiar prioridad',
        value: {
          priority: 'high',
          comment: 'Aumentar prioridad por solicitud del cliente'
        }
      }
    }
  })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateTicketDto: UpdateTicketDto,
  ) {
    return this.ticketsService.update(id, updateTicketDto);
  }

  @Delete(':id')
  @ApiOperation({ 
    summary: 'Eliminar un ticket',
    description: 'Elimina permanentemente un ticket del sistema (solo administradores).'
  })
  @ApiParam({
    name: 'id',
    description: 'ID único del ticket a eliminar (UUID)',
    example: '123e4567-e89b-12d3-a456-426614174000',
    type: 'string',
    format: 'uuid'
  })
  @ApiOkResponse({ 
    description: 'Ticket eliminado exitosamente',
    schema: {
      example: {
        message: 'Ticket eliminado exitosamente'
      }
    }
  })
  @ApiForbiddenResponse({ 
    description: 'No autorizado',
    schema: {
      example: {
        statusCode: 403,
        message: 'No tiene permiso para eliminar tickets',
        error: 'Forbidden'
      }
    }
  })
  async remove(@Param('id', ParseUUIDPipe) id: string) {
    await this.ticketsService.remove(id);
    return { message: 'Ticket eliminado exitosamente' };
  }
}