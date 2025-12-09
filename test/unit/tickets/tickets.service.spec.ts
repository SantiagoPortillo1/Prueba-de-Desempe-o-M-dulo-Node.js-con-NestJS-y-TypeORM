import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TicketsService } from '../../../src/modules/tickets/tickets.service';
import { Ticket, TicketStatus } from '../../../src/modules/tickets/entities/ticket.entity';
import { CreateTicketDto } from '../../../src/modules/tickets/dto/create-ticket.dto';
import { UpdateTicketDto } from '../../../src/modules/tickets/dto/update-ticket.dto';
import { BadRequestException, NotFoundException } from '@nestjs/common';

describe('TicketsService', () => {
  let service: TicketsService;
  let ticketRepository: Repository<Ticket>;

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

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TicketsService,
        {
          provide: getRepositoryToken(Ticket),
          useValue: {
            create: jest.fn().mockReturnValue(mockTicket),
            save: jest.fn().mockResolvedValue(mockTicket),
            findOne: jest.fn().mockResolvedValue(mockTicket),
            count: jest.fn().mockResolvedValue(0), // Por defecto, ningún ticket en progreso
          },
        },
      ],
    }).compile();

    service = module.get<TicketsService>(TicketsService);
    ticketRepository = module.get<Repository<Ticket>>(getRepositoryToken(Ticket));
  });

  it('debería estar definido', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('debería crear un ticket exitosamente', async () => {
      const result = await service.create(mockCreateTicketDto);
      
      expect(ticketRepository.create).toHaveBeenCalledWith({
        ...mockCreateTicketDto,
        client: { id: mockCreateTicketDto.clientId },
        category: { id: mockCreateTicketDto.categoryId },
        status: TicketStatus.OPEN,
      });
      
      expect(ticketRepository.save).toHaveBeenCalledWith(mockTicket);
      expect(result).toEqual(mockTicket);
    });
  });

  describe('update', () => {
    const ticketId = '550e8400-e29b-41d4-a716-446655440000';
    
    it('debería actualizar un ticket exitosamente', async () => {
      const updateData: UpdateTicketDto = {
        title: 'Problema con el servidor - Actualizado',
        description: 'El servidor no responde - Urgente',
      };

      const updatedTicket = {
        ...mockTicket,
        ...updateData,
      };

      (ticketRepository.save as jest.Mock).mockResolvedValueOnce(updatedTicket);

      const result = await service.update(ticketId, updateData);
      
      expect(ticketRepository.findOne).toHaveBeenCalledWith({
        where: { id: ticketId },
        relations: ['technician'],
      });
      
      expect(result).toEqual(updatedTicket);
    });

    it('debería lanzar NotFoundException si el ticket no existe', async () => {
      (ticketRepository.findOne as jest.Mock).mockResolvedValueOnce(undefined);
      
      await expect(service.update('invalid-id', {})).rejects.toThrow(NotFoundException);
    });

    describe('validaciones de estado', () => {
      it('debería permitir cambiar de OPEN a IN_PROGRESS', async () => {
        const updateData: UpdateTicketDto = {
          status: TicketStatus.IN_PROGRESS,
        };
        
        await service.update(ticketId, updateData);
        expect(ticketRepository.save).toHaveBeenCalled();
      });

      it('debería lanzar BadRequestException al intentar un cambio de estado no permitido', async () => {
        const updateData: UpdateTicketDto = {
          status: TicketStatus.CLOSED, // No se puede ir directamente a CLOSED desde OPEN
        };
        
        await expect(service.update(ticketId, updateData)).rejects.toThrow(BadRequestException);
      });
    });

    describe('validación de carga de trabajo del técnico', () => {
      it('debería permitir asignar un técnico si tiene menos de 5 tickets en progreso', async () => {
        const updateData: UpdateTicketDto = {
          status: TicketStatus.IN_PROGRESS,
          technicianId: '550e8400-e29b-41d4-a716-446655440003',
        };

        (ticketRepository.count as jest.Mock).mockResolvedValueOnce(4); // 4 tickets en progreso
        
        await service.update(ticketId, updateData);
        expect(ticketRepository.save).toHaveBeenCalled();
      });

      it('debería lanzar BadRequestException si el técnico ya tiene 5 tickets en progreso', async () => {
        const updateData: UpdateTicketDto = {
          status: TicketStatus.IN_PROGRESS,
          technicianId: '550e8400-e29b-41d4-a716-446655440003',
        };

        (ticketRepository.count as jest.Mock).mockResolvedValueOnce(5); // 5 tickets en progreso
        
        await expect(service.update(ticketId, updateData)).rejects.toThrow(
          'El técnico ya tiene 5 tickets en progreso. No se le pueden asignar más.'
        );
      });
    });
  });
});
