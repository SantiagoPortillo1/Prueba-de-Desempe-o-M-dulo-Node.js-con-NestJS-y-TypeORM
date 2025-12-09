import { ExtractJwt, Strategy } from 'passport-jwt';
import { PassportStrategy } from '@nestjs/passport';
import { Injectable } from '@nestjs/common';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor() {
    super({
      //extrae el token
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
    
      ignoreExpiration: false,
    
      secretOrKey: 'TU_SECRETO_SUPER_SECRETO', 
    });
  }

  // Esta función se ejecuta si el token es válido
  async validate(payload: any) {
    // Lo que retornes aquí se inyectará en el objeto `request.user`
    return { userId: payload.sub, email: payload.email, role: payload.role };
  }
}