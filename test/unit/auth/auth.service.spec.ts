import { Test, TestingModule } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { AuthService } from '../../../src/modules/auth/auth.service';
import { UsersService } from '../../../src/modules/users/users.service';
import { User } from '../../../src/modules/users/entities/user.entity';
import { UnauthorizedException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';

describe('AuthService', () => {
  let service: AuthService;
  let usersService: jest.Mocked<UsersService>;
  let jwtService: JwtService;

  // Datos de prueba
  const mockUser = {
    id: '550e8400-e29b-41d4-a716-446655440000',
    email: 'test@example.com',
    password: 'hashedpassword',
    name: 'Test User',
    role: 'user',
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockLoginDto = {
    email: 'test@example.com',
    password: 'password123',
  };

  beforeEach(async () => {
    // Crear mocks para las dependencias
    const mockUsersService = {
      findOneByEmail: jest.fn(),
    };

    const mockJwtService = {
      sign: jest.fn().mockReturnValue('mock-jwt-token'),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: UsersService,
          useValue: mockUsersService,
        },
        {
          provide: JwtService,
          useValue: mockJwtService,
        },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    usersService = module.get(UsersService) as jest.Mocked<UsersService>;
    jwtService = module.get<JwtService>(JwtService);

    // Mock de bcrypt.compare
    (bcrypt.compare as jest.Mock) = jest.fn();
  });

  it('debería estar definido', () => {
    expect(service).toBeDefined();
  });

  describe('validateUser', () => {
    it('debería validar y retornar el usuario cuando las credenciales son correctas', async () => {
      // Configurar mocks
      const { password, ...expectedUser } = mockUser;
      usersService.findOneByEmail.mockResolvedValue(mockUser as User);
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);

      // Ejecutar
      const result = await service.validateUser(mockLoginDto.email, mockLoginDto.password);

      // Verificar
      expect(usersService.findOneByEmail).toHaveBeenCalledWith(mockLoginDto.email);
      expect(bcrypt.compare).toHaveBeenCalledWith(mockLoginDto.password, mockUser.password);
      expect(result).toEqual(expectedUser);
    });

    it('debería retornar null cuando el usuario no existe', async () => {
      // Configurar mocks
      usersService.findOneByEmail.mockResolvedValue(null);

      // Ejecutar
      const result = await service.validateUser('nonexistent@example.com', 'password');

      // Verificar
      expect(result).toBeNull();
      expect(bcrypt.compare).not.toHaveBeenCalled();
    });

    it('debería retornar null cuando la contraseña es incorrecta', async () => {
      // Configurar mocks
      usersService.findOneByEmail.mockResolvedValue(mockUser as User);
      (bcrypt.compare as jest.Mock).mockResolvedValue(false);

      // Ejecutar
      const result = await service.validateUser(mockLoginDto.email, 'wrongpassword');

      // Verificar
      expect(result).toBeNull();
      expect(bcrypt.compare).toHaveBeenCalledWith('wrongpassword', mockUser.password);
    });

    it('debería manejar el caso cuando el usuario no tiene contraseña', async () => {
      // Configurar mocks
      const userWithoutPassword = { ...mockUser, password: undefined };
      usersService.findOneByEmail.mockResolvedValue(userWithoutPassword as User);

      // Ejecutar
      const result = await service.validateUser(mockLoginDto.email, 'anypassword');

      // Verificar
      expect(result).toBeNull();
      expect(bcrypt.compare).not.toHaveBeenCalled();
    });
  });

  describe('login', () => {
    it('debería retornar un token de acceso', async () => {
      // Configurar mocks
      const mockPayload = { email: mockUser.email, sub: mockUser.id };
      
      // Ejecutar
      const result = await service.login(mockUser);

      // Verificar
      expect(jwtService.sign).toHaveBeenCalledWith(mockPayload);
      expect(result).toEqual({
        access_token: 'mock-jwt-token',
      });
    });
  });
});
