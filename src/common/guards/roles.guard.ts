/* eslint-disable prettier/prettier */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from '../decorators/roles.decorator';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    try {
      const requiredRoles = this.reflector.getAllAndOverride<string[]>(ROLES_KEY, [
        context.getHandler(),
        context.getClass(),
      ]);

      if (!requiredRoles || requiredRoles.length === 0) return true;

      const request = context.switchToHttp().getRequest();
      const user = request.user;

      if (!user) {
        console.error('Usuario no encontrado en la request');
        throw new ForbiddenException('No se encontró información del usuario');
      }

      if (!requiredRoles.includes(user.role)) {
        console.warn(`Usuario con rol ${user.role} no autorizado para acceder`);

        const method = request.method;
        let action = '';

        switch (method) {
          case 'GET':
            action = 'consultar';
            break;
          case 'POST':
            action = 'crear';
            break;
          case 'PUT':
          case 'PATCH':
            action = 'actualizar';
            break;
          case 'DELETE':
            action = 'eliminar';
            break;
          default:
            action = 'realizar esta acción';
        }

        throw new ForbiddenException(`No tienes permiso para ${action} este recurso`);
      }

      return true;
    } catch (error) {
      console.error('Error en RolesGuard:', error);
      throw error;
    }
  }
}
