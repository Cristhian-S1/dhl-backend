/* eslint-disable prettier/prettier */
import { Body, Controller, Post } from '@nestjs/common';
import { UsuarioService } from './usuario.service';
import { LogearUsuarioRequestDto } from './dto/logear-request.dto';
import { LogearUsuarioResponseDto } from './dto/logear-response.dto';
import { RegistrarUsuarioRequestDto } from './dto/registrar-request.dto';

@Controller('usuario')
export class UsuarioController {
  constructor(private usuarioServicio: UsuarioService) {}

  @Post('login')
  public async login(
    @Body() request: LogearUsuarioRequestDto,
  ): Promise<LogearUsuarioResponseDto> {
    return await this.usuarioServicio.logear(request);
  }

  @Post('register')
  public async register(
    @Body() request: RegistrarUsuarioRequestDto,
  ): Promise<any> {
    return this.usuarioServicio.registrar(request);
  }
}
