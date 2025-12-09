import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
  ) {}

  async create(createUserDto: CreateUserDto): Promise<Omit<User, 'password'>> {
    const salt = await bcrypt.genSalt();
    const hashedPassword = await bcrypt.hash(createUserDto.password, salt);

    const newUser = this.usersRepository.create({
      ...createUserDto,
      password: hashedPassword,
    });

    const savedUser = await this.usersRepository.save(newUser);
    const { password, ...result } = savedUser;
    return result;
  }

  // 👇 AQUÍ ESTÁ LA SOLUCIÓN MÁGICA
  async findOneByEmail(email: string): Promise<User | null> {
    return this.usersRepository.createQueryBuilder('user')
      .where('user.email = :email', { email })
      .addSelect('user.password') // <--- ESTO OBLIGA A TRAER EL PASSWORD
      .getOne();
  }

  async findOne(id: string) {
    return this.usersRepository.findOne({ 
      where: { id },
      select: ['id', 'name', 'email', 'role', 'createdAt', 'updatedAt']
    });
  }

  // ... otros métodos pueden ir aquí
}