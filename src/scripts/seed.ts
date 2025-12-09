import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { UsersService } from '../modules/users/users.service';
import { UserRole, User } from '../modules/users/entities/user.entity';
import { TicketsService } from '../modules/tickets/tickets.service';
import { CategoriesService } from '../modules/categories/categories.service';
import { TicketStatus, TicketPriority } from '../modules/tickets/entities/ticket.entity';
import { Category } from '../modules/categories/entities/category.entity';
import { Repository } from 'typeorm';
import { Client } from '../modules/clients/entities/client.entity';
import { Technician } from '../modules/technicians/entities/technician.entity';
import { getRepositoryToken } from '@nestjs/typeorm';
import { CreateUserDto } from '../modules/users/dto/create-user.dto';

async function bootstrap() {
  try {
    // Creamos el contexto de la aplicación 
    const app = await NestFactory.createApplicationContext(AppModule);
    
    // Obtenemos los servicios necesarios
    const usersService = app.get(UsersService);
    const categoriesService = app.get(CategoriesService);
    const ticketsService = app.get(TicketsService);
    
    // Obtenemos los repositorios directamente
    const clientRepository = app.get<Repository<Client>>(getRepositoryToken(Client));
    const technicianRepository = app.get<Repository<Technician>>(getRepositoryToken(Technician));
    
    console.log('🌱 Iniciando Seeding...');

    // --- 1. Crear Usuario Admin (Técnico) ---
    const adminEmail = 'admin@admin.com';
    let admin: User | null = await usersService.findOneByEmail(adminEmail);
    
    if (!admin) {
      // Primero creamos el usuario admin
      const adminUserData: CreateUserDto = {
        email: adminEmail,
        password: 'admin123',
        name: 'Administrador',
        role: UserRole.ADMIN
      };
      const createdAdmin = await usersService.create(adminUserData);
      admin = await usersService.findOneByEmail(adminEmail); // Fetch the full user record
      
      // Luego creamos el técnico asociado
      if (admin) { // Asegurando que admin no sea nulo
        const technician = technicianRepository.create({
          id: admin.id,
          specialty: 'Soporte General',
          availability: true
        });
        await technicianRepository.save(technician);
      }
      
      console.log('✅ Usuario ADMIN/TÉCNICO creado exitosamente.');
    } else {
      console.log('⚠️ El usuario ADMIN ya existe. Saltando...');
      
      // Verificamos si ya existe como técnico
      const existingTechnician = await technicianRepository.findOne({ where: { id: admin.id } });
      if (!existingTechnician) {
        const technician = technicianRepository.create({
          id: admin.id,
          specialty: 'Soporte General',
          availability: true
        });
        await technicianRepository.save(technician);
        console.log('✅ Registro de TÉCNICO creado para el admin existente.');
      }
    }

    // --- 2. Crear Usuario Cliente ---
    const clientEmail = 'user@test.com';
    let client: User | null = await usersService.findOneByEmail(clientEmail);
    let clientRecord: Client | null = null;
    
    if (!client) {
      // Primero creamos el usuario cliente
      const clientUserData: CreateUserDto = {
        email: clientEmail,
        password: 'user123',
        name: 'Usuario de Prueba',
        role: UserRole.CLIENT
      };
      const createdClient = await usersService.create(clientUserData);
      client = await usersService.findOneByEmail(clientEmail); // Fetch the full user record
      
      // Luego creamos el cliente asociado
      if (client) { // Asegurando que client no sea nulo
        clientRecord = clientRepository.create({
          id: client.id,
          company: 'Empresa de Prueba',
          contactEmail: clientEmail,
          phone: '+1234567890'
        });
        await clientRepository.save(clientRecord);
      }
      
      console.log('✅ Usuario CLIENTE creado exitosamente.');
    } else {
      console.log('⚠️ El usuario CLIENTE ya existe. Saltando...');
      
      // Verificamos si ya existe como cliente
      clientRecord = await clientRepository.findOne({ where: { id: client.id } });
      if (!clientRecord) {
        clientRecord = clientRepository.create({
          id: client.id,
          company: 'Empresa de Prueba',
          contactEmail: clientEmail,
          phone: '+1234567890'
        });
        await clientRepository.save(clientRecord);
        console.log('✅ Registro de CLIENTE creado para el usuario existente.');
      }
    }

    // --- 3. Crear Categorías ---
    const categories = [
      { name: 'Soporte Técnico', description: 'Problemas con equipos o software' },
      { name: 'Facturación', description: 'Consultas sobre facturas y pagos' },
      { name: 'Acceso', description: 'Problemas con el acceso al sistema' },
    ];

    const createdCategories: Category[] = [];
    
    // Primero intentamos obtener las categorías existentes
    try {
      const existingCategories = await categoriesService.findAll();
      
      // Si ya hay categorías, las usamos
      if (existingCategories && existingCategories.length > 0) {
        console.log('✅ Categorías existentes encontradas:');
        existingCategories.forEach(cat => {
          console.log(`- ${cat.name} (${cat.id})`);
          createdCategories.push(cat);
        });
      } else {
        // Si no hay categorías, las creamos
        for (const categoryData of categories) {
          try {
            const category = await categoriesService.create(categoryData);
            createdCategories.push(category);
            console.log(`✅ Categoría "${category.name}" (${category.id}) creada exitosamente.`);
          } catch (error) {
            console.error(`❌ Error al crear categoría "${categoryData.name}":`, error.message);
          }
        }
      }
    } catch (error) {
      console.error('❌ Error al obtener categorías existentes:', error.message);
    }

    // --- 4. Verificar datos necesarios ---
    if (!client || !clientRecord) {
      throw new Error('No se pudo crear o encontrar el registro del cliente.');
    }

    if (!admin) {
      throw new Error('No se pudo crear o encontrar el administrador.');
    }

    if (createdCategories.length < 3) {
      throw new Error('No se encontraron todas las categorías necesarias.');
    }
    
    console.log('\n--- Resumen de IDs ---');
    console.log('ID Cliente:', client.id);
    console.log('ID Admin/Técnico:', admin.id);
    console.log('Categorías disponibles:', createdCategories.map(c => `${c.name} (${c.id})`).join(', '));

    // --- 5. Crear Tickets de Prueba ---
    const tickets = [
      {
        title: 'No puedo iniciar sesión',
        description: 'Al intentar iniciar sesión me aparece un error de credenciales inválidas',
        priority: TicketPriority.HIGH,
        clientId: client.id,
        categoryId: createdCategories[2].id,
      },
      {
        title: 'Error en factura',
        description: 'Mi factura del mes de diciembre tiene un cargo incorrecto',
        priority: TicketPriority.MEDIUM,
        clientId: client.id,
        categoryId: createdCategories[1].id,
      },
      {
        title: 'Mi computadora no enciende',
        description: 'Al presionar el botón de encendido, no hay ninguna respuesta',
        priority: TicketPriority.HIGH,
        clientId: client.id,
        categoryId: createdCategories[0].id,
        status: TicketStatus.IN_PROGRESS,
        technicianId: admin.id,
      },
    ];

    for (const ticketData of tickets) {
      try {
        // Verificar que la categoría existe
        const categoryExists = createdCategories.some(cat => cat.id === ticketData.categoryId);
        if (!categoryExists) {
          console.error(`❌ Error: La categoría con ID ${ticketData.categoryId} no existe`);
          continue;
        }

        // Crear el objeto de ticket con la estructura correcta
        const ticketToCreate = {
          title: ticketData.title,
          description: ticketData.description,
          priority: ticketData.priority,
          clientId: ticketData.clientId,
          categoryId: ticketData.categoryId,
          status: ticketData.status || TicketStatus.OPEN,
        };

        console.log('\n--- Creando ticket ---');
        console.log('Título:', ticketToCreate.title);
        console.log('Cliente ID:', ticketToCreate.clientId);
        console.log('Categoría ID:', ticketToCreate.categoryId);
        console.log('Prioridad:', ticketToCreate.priority);
        
        // Crear el ticket
        const ticket = await ticketsService.create(ticketToCreate);
        console.log(`✅ Ticket "${ticket.title}" (ID: ${ticket.id}) creado exitosamente.`);
        
        // Si el ticket tiene un técnico asignado, actualizarlo después de la creación
        if (ticketData.technicianId) {
          console.log(`Asignando técnico al ticket...`);
          try {
            await ticketsService.update(ticket.id, { 
              technicianId: ticketData.technicianId,
              status: ticketData.status || TicketStatus.IN_PROGRESS
            });
            console.log(`✅ Técnico asignado correctamente.`);
          } catch (updateError) {
            console.error(`❌ Error al asignar técnico:`, updateError.message);
          }
        }
      } catch (error) {
        console.error(`❌ Error al crear ticket "${ticketData.title}":`, error.message);
        if (error.response) {
          console.error('Detalles del error:', error.response);
        }
      }
    }

    console.log('🌱 Seeding finalizado.');
    await app.close();
    process.exit(0);
  } catch (error) {
    console.error('❌ Error durante el seeding:', error);
    process.exit(1);
  }
}

bootstrap();