import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, FindOptionsWhere } from 'typeorm';
import { Ticket, TicketStatus } from './entities/ticket.entity';
import { CreateTicketDto } from './dto/create-ticket.dto';
import { UpdateTicketDto } from './dto/update-ticket.dto';

export interface FindAllTicketsParams {
  status?: TicketStatus;
  priority?: string;
  technicianId?: string;
  clientId?: string;
}

@Injectable()
export class TicketsService {
  constructor(
    @InjectRepository(Ticket)
    private readonly ticketRepository: Repository<Ticket>,
  ) {}

  async create(createTicketDto: CreateTicketDto) {
    const ticket = this.ticketRepository.create({
      ...createTicketDto,
      client: { id: createTicketDto.clientId },
      category: { id: createTicketDto.categoryId },
      status: TicketStatus.OPEN,
    });

    return await this.ticketRepository.save(ticket);
  }

  async findAll(params: FindAllTicketsParams) {
    const { status, priority, technicianId, clientId } = params;
    const where: FindOptionsWhere<Ticket> = {};

    if (status) where.status = status;
    if (priority) where.priority = priority as any; // Assuming priority is a valid enum
    if (technicianId) where.technician = { id: technicianId };
    if (clientId) where.client = { id: clientId };

    return this.ticketRepository.find({
      where,
      relations: ['client', 'technician', 'category'],
      order: { createdAt: 'DESC' },
    });
  }

  async update(id: string, updateTicketDto: UpdateTicketDto) {
    // busca el ticket actual para ver su estado y tecnico 
    const ticket = await this.ticketRepository.findOne({
      where: { id },
      relations: ['technician'],
    });

    if (!ticket) {
      throw new NotFoundException(`El ticket con ID ${id} no existe`);
    }

    // validaciones 
    if (updateTicketDto.status && updateTicketDto.status !== ticket.status) {
      this.validateStatusTransition(ticket.status, updateTicketDto.status);
    }

    // validacion de tecnico (regla de los 5 tickets)
    if (
      (updateTicketDto.technicianId || ticket.technician) &&
      (updateTicketDto.status === TicketStatus.IN_PROGRESS || ticket.status === TicketStatus.IN_PROGRESS)
    ) {
      const techIdToCheck = updateTicketDto.technicianId || ticket.technician?.id;
      if (techIdToCheck) {
        await this.validateTechnicianWorkload(techIdToCheck);
      }
    }

    if (updateTicketDto.technicianId) {
      ticket.technician = { id: updateTicketDto.technicianId } as any;
    }

    Object.assign(ticket, updateTicketDto);

    return this.ticketRepository.save(ticket);
  }

  // --- metodos privados ---

  private validateStatusTransition(current: TicketStatus, next: TicketStatus) {
    const allowedTransitions: Record<TicketStatus, TicketStatus[]> = {
      [TicketStatus.OPEN]: [TicketStatus.IN_PROGRESS],
      [TicketStatus.IN_PROGRESS]: [TicketStatus.RESOLVED],
      [TicketStatus.RESOLVED]: [TicketStatus.CLOSED, TicketStatus.IN_PROGRESS],
      [TicketStatus.CLOSED]: [],
    };

    const allowed = allowedTransitions[current];

    if (!allowed || !allowed.includes(next)) {
      throw new BadRequestException(
        `No es posible cambiar el estado de ${current} a ${next}`,
      );
    }
  }

  private async validateTechnicianWorkload(technicianId: string) {
    const activeTicketsCount = await this.ticketRepository.count({
      where: {
        technician: { id: technicianId },
        status: TicketStatus.IN_PROGRESS,
      },
    });

    if (activeTicketsCount >= 5) {
      throw new BadRequestException(
        'El técnico ya tiene 5 tickets en progreso. No se le pueden asignar más.',
      );
    }
  }

  async findOne(id: string) {
    const ticket = await this.ticketRepository.findOne({
      where: { id },
      relations: ['client', 'technician', 'category'],
    });
    
    if (!ticket) {
      throw new NotFoundException(`Ticket con ID ${id} no encontrado`);
    }
    
    return ticket;
  }

  async remove(id: string) {
    const result = await this.ticketRepository.delete(id);
    
    if (result.affected === 0) {
      throw new NotFoundException(`No se encontró el ticket con ID ${id}`);
    }
    
    return { success: true, message: 'Ticket eliminado correctamente' };
  }
}
