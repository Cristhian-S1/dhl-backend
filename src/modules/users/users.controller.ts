import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Put,
  Req,
  UseGuards,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { UpdateUserDto } from './dto/update-user.dto';
import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiParam,
  ApiResponse,
} from '@nestjs/swagger';
import { Request } from 'express';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('me')
  @ApiOperation({
    summary: 'Obtener usuario autenticado',
    description: 'Devuelve los detalles del usuario actualmente autenticado',
  })
  @ApiResponse({
    status: 200,
    description: 'Usuario obtenido exitosamente',
    schema: {
      example: {
        user_id: 1,
        email: 'usuario@ejemplo.com',
        password:
          '$2b$10$3xvdAqD2nzjMU8JyIs3V.ez1WxHjP82Uum89lC/yn4VTeviafuowe',
        firstName: 'Juan',
        lastName: 'Pérez',
        phone: '+593991234567',
        role: 'client',
        isActive: true,
      },
    },
  })
  @ApiResponse({ status: 401, description: 'No autorizado' })
  getAuthenticatedUser(@Req() req: Request) {
    const user = req.user as any;
    return this.usersService.findById(user.user_id);
  }

  @Put(':id')
  @ApiOperation({
    summary: 'Actualizar usuario',
    description: 'Actualiza la información personal del usuario',
  })
  @ApiParam({
    name: 'id',
    description: 'ID del usuario a actualizar',
    type: Number,
    example: 1,
  })
  @ApiBody({
    type: UpdateUserDto,
    examples: {
      example1: {
        summary: 'Actualización básica',
        value: {
          firstName: 'Juan Carlos',
          phone: '+593992233445',
        },
      },
    },
  })
  @ApiResponse({
    status: 200,
    description: 'Usuario actualizado exitosamente',
    schema: {
      example: {
        user_id: 1,
        email: 'usuario@ejemplo.com',
        password:
          '$2b$10$3xvdAqD2nzjMU8JyIs3V.ez1WxHjP82Uum89lC/yn4VTeviafuowe',
        lastName: 'Sanchez',
        role: 'admin',
        isActive: true,
      },
    },
  })
  @ApiResponse({ status: 400, description: 'Datos inválidos' })
  @ApiResponse({ status: 401, description: 'No autorizado' })
  @ApiResponse({ status: 404, description: 'Usuario no encontrado' })
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateUserDto) {
    return this.usersService.update(id, dto);
  }
}
