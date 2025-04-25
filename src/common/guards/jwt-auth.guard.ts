/* eslint-disable prettier/prettier */
/* eslint-disable @typescript-eslint/no-unsafe-return */


import { Injectable, UnauthorizedException } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  handleRequest(err, user) {
    // Si hay un error o no se encuentra al usuario, lanzamos una excepción
    if (err || !user) {
      throw err || new UnauthorizedException(); // Lanza una excepción si no se encuentra al usuario
    }
    return user; // Devuelve al usuario si todo está correcto
  }
}
