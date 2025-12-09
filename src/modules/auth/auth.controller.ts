import { Controller, Request, Post, UseGuards, Get, Body, UnauthorizedException } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  // Endpoint público: POST /auth/login
  @Post('login')
  async login(@Body() loginDto: LoginDto) {
    // 1. Validamos las credenciales contra la base de datos
    const user = await this.authService.validateUser(
      loginDto.email,
      loginDto.password,
    );

    // 2. Si no existe o pass incorrecto, lanzamos error 401
    if (!user) {
      throw new UnauthorizedException('Credenciales incorrectas');
    }

    // 3. Si todo ok, retornamos el token
    return this.authService.login(user);
  }

  // Endpoint protegido: GET /auth/profile
  // Requiere enviar el Header -> Authorization: Bearer <TOKEN>
  @UseGuards(AuthGuard('jwt'))
  @Get('profile')
  getProfile(@Request() req) {
    // req.user contiene lo que devolvió el método validate() en jwt.strategy.ts
    return req.user;
  }
}