import { Test, TestingModule } from '@nestjs/testing';
import { TicketsController } from '../../../src/modules/tickets/tickets.controller';
import { TicketsService } from '../../../src/modules/tickets/tickets.service';
import { CreateTicketDto } from '../../../src/modules/tickets/dto/create-ticket.dto';
import { UpdateTicketDto } from '../../../src/modules/tickets/dto/update-ticket.dto';
import { TicketStatus } from '../../../src/modules/tickets/entities/ticket.entity';
import { BadRequestException, NotFoundException } from '@nestjs/common';

describe('TicketsController', () => {
  let controller: TicketsController;
  let service: TicketsService;

  // Datos de prueba
  const mockTicket = {
    id: '550e8400-e29b-41d4-a716-446655440000',
    title: 'Problema con el servidor',
    description: 'El servidor no responde',
    status: TicketStatus.OPEN,
    priority: 'medium',
    client: { id: '550e8400-e29b-41d4-a716-446655440001' },
    category: { id: '550e8400-e29b-41d4-a716-446655440002' },
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockCreateTicketDto: CreateTicketDto = {
    title: 'Problema con el servidor',
    description: 'El servidor no responde',
    clientId: '550e8400-e29b-41d4-a716-446655440001',
    categoryId: '550e8400-e29b-41d4-a716-446655440002',
  };

  const mockUpdateTicketDto: UpdateTicketDto = {
    status: TicketStatus.IN_PROGRESS,
    technicianId: '550e8400-e29b-41d4-a716-446655440003',
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [TicketsController],
      providers: [
        {
          provide: TicketsService,
          useValue: {
            create: jest.fn().mockResolvedValue(mockTicket),
            update: jest.fn().mockResolvedValue({
              ...mockTicket,
              ...mockUpdateTicketDto,
            }),
          },
        },
      ],
    }).compile();

    controller = module.get<TicketsController>(TicketsController);
    service = module.get<TicketsService>(TicketsService);
  });

  it('debería estar definido', () => {
    expect(controller).toBeDefined();
  });

  describe('create', () => {
    it('debería crear un ticket exitosamente', async () => {
      const result = await controller.create(mockCreateTicketDto);
      
      expect(service.create).toHaveBeenCalledWith(mockCreateTicketDto);
      expect(result).toEqual(mockTicket);
    });

    it('debería lanzar una excepción si el servicio falla', async () => {
      const error = new BadRequestException('Error al crear el ticket');
      jest.spyOn(service, 'create').mockRejectedValueOnce(error);
      
      await expect(controller.create(mockCreateTicketDto)).rejects.toThrow(BadRequestException);
    });
  });

  describe('update', () => {
    const ticketId = '550e8400-e29b-41d4-a716-446655440000';
    
    it('debería actualizar un ticket exitosamente', async () => {
      const result = await controller.update(ticketId, mockUpdateTicketDto);
      
      expect(service.update).toHaveBeenCalledWith(ticketId, mockUpdateTicketDto);
      expect(result).toEqual({
        ...mockTicket,
        ...mockUpdateTicketDto,
      });
    });

    it('debería lanzar una excepción si el ticket no existe', async () => {
      const error = new NotFoundException(`El ticket con ID ${ticketId} no existe`);
      jest.spyOn(service, 'update').mockRejectedValueOnce(error);
      
      await expect(controller.update(ticketId, mockUpdateTicketDto)).rejects.toThrow(NotFoundException);
    });

    it('debería lanzar una excepción si el ID no es un UUID válido', async () => {
      // Esto es manejado automáticamente por el ParseUUIDPipe
      // Solo para demostrar que el controlador está configurado correctamente
      const invalidId = 'invalid-id';
      
      // Aquí esperamos que el ParseUUIDPipe lance una excepción antes de llegar al servicio
      // La prueba real de validación de UUID se haría en una prueba e2e
      await expect(controller.update(invalidId, mockUpdateTicketDto)).rejects.toThrow();
    });
  });
});
