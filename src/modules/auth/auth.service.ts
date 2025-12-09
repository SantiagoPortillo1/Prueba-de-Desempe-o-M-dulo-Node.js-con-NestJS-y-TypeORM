import { Injectable } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
  ) {}

  async validateUser(email: string, pass: string): Promise<any> {
    // 1. Buscamos el usuario en la DB
    const user = await this.usersService.findOneByEmail(email);

    // 🔍 DEBUG: Esto imprimirá en tu terminal qué encontró la DB
    console.log('--- INTENTO DE LOGIN ---');
    console.log(`Email recibido: ${email}`);
    console.log('Usuario encontrado en DB:', user);

    // 2. Si el usuario es null (no existe), retornamos null sin comparar nada
    if (!user) {
      console.log('❌ Usuario no encontrado.');
      return null;
    }

    // 3. 🛡️ FIX CRÍTICO: Verificamos que user.password exista
    // El error "data and hash arguments required" ocurre si user.password es undefined
    if (!user.password) {
      console.error('⚠️ ERROR GRAVE: El usuario existe pero NO TIENE contraseña guardada en la DB.');
      return null;
    }

    // 4. Ahora es seguro comparar (bcrypt no fallará)
    const isMatch = await bcrypt.compare(pass, user.password);

    if (isMatch) {
      console.log('✅ Contraseña correcta.');
      const { password, ...result } = user;
      return result;
    }

    console.log('❌ Contraseña incorrecta.');
    return null;
  }

  async login(user: any) {
    const payload = { 
      email: user.email, 
      sub: user.id,
      role: user.role // Incluir el rol en el payload
    };
    return {
      access_token: this.jwtService.sign(payload),
    };
  }
}