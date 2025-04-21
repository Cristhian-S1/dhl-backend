/* eslint-disable prettier/prettier */
import { HttpException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { UsuarioEntidad } from './entities/usuario.entity';
import { Repository } from 'typeorm';
import { RegistrarUsuarioRequestDto } from './dto/registrar-request.dto';
import { RegistrarUsuarioResponseDto } from './dto/registrar-response.dto';
import { hash, compare } from 'bcrypt';
import { LogearUsuarioRequestDto } from './dto/logear-request.dto';
import { LogearUsuarioResponseDto } from './dto/logear-response.dto';

@Injectable()
export class UsuarioService {
  constructor(
    @InjectRepository(UsuarioEntidad)
    private readonly usuarioRepositorio: Repository<UsuarioEntidad>,
  ) {}

  public async registrar(
    request: RegistrarUsuarioRequestDto,
  ): Promise<RegistrarUsuarioResponseDto> {
    const { contrasena } = request;
    const constrasenaEncriptada = await hash(contrasena, 10);

    request = { ...request, contrasena: constrasenaEncriptada };

    const usuario: UsuarioEntidad = new UsuarioEntidad(request);
    const resultado: UsuarioEntidad = this.usuarioRepositorio.create(usuario);

    await this.usuarioRepositorio.save(resultado);

    const response: RegistrarUsuarioResponseDto = {
      status: 'Usuario registrado',
    } as RegistrarUsuarioResponseDto;

    return response;
  }

  public async logear(
    validar: LogearUsuarioRequestDto,
  ): Promise<LogearUsuarioResponseDto> {
    try {
      const { email } = validar;
      const resultado: UsuarioEntidad = await this.usuarioRepositorio.findOneBy(
        { email },
      );

      if (!resultado) throw new HttpException('Usuario no encontrado', 404);

      const { contrasena } = validar;
      const validarContrasena: boolean = await compare(
        contrasena,
        resultado.contrasena,
      );

      if (!validarContrasena)
        throw new HttpException('Contrasena incorrecta', 403);

      const response: LogearUsuarioResponseDto = {
        status: 'Usuario autenticado',
      } as LogearUsuarioResponseDto;
      return response;
    } catch (error: any) {
      throw new Error(error);
    }
  }
}
