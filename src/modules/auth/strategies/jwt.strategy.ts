import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private configService: ConfigService) {
    const secret = configService.get<string>('secret');

    if (!secret) {
      throw new Error(
        'JWT secret is not defined. Please set JWT_SECRET in your environment or configuration.',
      );
    }

    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: secret, // si no está configurado, lanzará un error
    });
  }

  /**
   * Valida el payload del JWT
   * @param payload - Objeto con los datos del token JWT
   * @returns Objeto con los datos del usuario autenticado
   */
  async validate(payload: any) {
    return { user_id: payload.sub, email: payload.email, role: payload.role };
  }
}
