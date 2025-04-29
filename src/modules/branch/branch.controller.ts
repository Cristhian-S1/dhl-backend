/* eslint-disable prettier/prettier */
import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  Patch,
  HttpCode,
  UseGuards,
  Req,
} from '@nestjs/common';
import { BranchService } from './branch.service';
import { CreateBranchDto } from './dto/create-branch.dto';
import { UpdateBranchDto } from './dto/update-branch.dto';
import {
  ApiBearerAuth,
  ApiExtraModels,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { Branch } from 'src/database/entities/branch.entity';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { Roles } from 'src/common/decorators/roles.decorator';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { Request } from 'express';

@ApiExtraModels(CreateBranchDto, UpdateBranchDto)
@ApiTags('Branches')
@ApiBearerAuth() // Para indicar que se necesita token JWT en Swagger UI
@Controller('branch')
export class BranchController {
  constructor(private readonly branchService: BranchService) {}

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @HttpCode(201)
  @ApiOperation({ summary: 'Crear nueva sucursal' })
  @ApiResponse({
    status: 201,
    description: 'Sucursal creada exitosamente',
    type: Branch,
  })
  @ApiResponse({
    status: 409,
    description: 'Conflicto: ya existe una sucursal con estos datos',
  })
  create(
    @Body() createBranchDto: CreateBranchDto,
    @Req() createBranchDto2: Request,
  ) {
    const user = createBranchDto2.user as any;
    console.log(user);
    return this.branchService.create(createBranchDto);
  }

  @Get()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @ApiOperation({ summary: 'Obtener todas las sucursales' })
  @ApiResponse({
    status: 200,
    description: 'Listado de sucursales obtenido',
    type: [Branch],
  })
  findAll() {
    return this.branchService.findAll();
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @ApiOperation({ summary: 'Obtener una sucursal por ID' })
  @ApiResponse({
    status: 200,
    description: 'Sucursal encontrada',
    type: Branch,
  })
  @ApiResponse({
    status: 404,
    description: 'Sucursal no encontrada',
  })
  findOne(@Req() req: Request) {
    const user = req.user as any;
    return this.branchService.findOne(user.user_id);
  }

  @Patch(':id') // Actualización parcial
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @HttpCode(200)
  @ApiOperation({ summary: 'Actualizar sucursal' })
  @ApiResponse({
    status: 200,
    description: 'Sucursal actualizada',
    type: Branch,
  })
  @ApiResponse({
    status: 404,
    description: 'Sucursal no encontrada',
  })
  @ApiResponse({
    status: 409,
    description: 'Conflicto: datos duplicados',
  })
  update(@Req() req: Request, @Body() updateBranchDto: UpdateBranchDto) {
    const user = req.user as any;
    return this.branchService.update(user.user_id, updateBranchDto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @ApiOperation({ summary: 'Eliminar sucursal' })
  @ApiResponse({
    status: 200,
    description: 'Sucursal eliminada',
    schema: {
      example: { message: 'Branch with ID 1 has been successfully deleted' },
    },
  })
  @ApiResponse({
    status: 404,
    description: 'Sucursal no encontrada',
  })
  remove(@Req() req: Request) {
    const user = req.user as any;
    return this.branchService.remove(user.user_id);
  }
}
