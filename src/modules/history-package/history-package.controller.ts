import {
  Controller,
  Patch,
  Post,
  UseGuards,
  Body,
  Get,
  Param,
  Delete,
} from '@nestjs/common';
import { HistoryPackageService } from './history-package.service';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { newHistoryPackageDto } from './dto/create-history-package.dto';
import { Roles } from 'src/common/decorators/roles.decorator';
import { updateHistoryPkgDto } from './dto/update-history-package.dto';
import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';

@ApiTags('Historial de Paquetes')
@ApiBearerAuth()
@Controller('history-package')
export class HistoryPackageController {
  constructor(private readonly historyPackageService: HistoryPackageService) {}

  @Post()
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Crear un nuevo historial de paquete' })
  @ApiResponse({ status: 201, description: 'Historial creado exitosamente' })
  @ApiBody({ type: newHistoryPackageDto })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  async createRoute(@Body() newHistoryPackageDto: newHistoryPackageDto) {
    return this.historyPackageService.createhistoryPackage(
      newHistoryPackageDto,
    );
  }

  @ApiOperation({ summary: 'Obtener historial por ID' })
  @ApiParam({ name: 'id', type: Number })
  @ApiResponse({ status: 200, description: 'Historial obtenido exitosamente' })
  @Get(':id')
  async findOne(@Param('id') id: number) {
    return this.historyPackageService.findOne(id);
  }

  @ApiOperation({ summary: 'Obtener todos los historiales del paquete' })
  @ApiParam({ name: 'trackingNumber', type: String })
  @ApiResponse({
    status: 200,
    description: 'Historial del paquete obtenido exitosamente',
  })
  @Get('tracking/:trackingNumber')
  async findAllbyTrackingNumber(@Param('trackingNumber') trackingNumber: string) {
    return this.historyPackageService.findAllByTrackingNumber(trackingNumber);
  }

  @Get()
  @ApiOperation({ summary: 'Listar todos los historiales de paquetes' })
  @ApiResponse({ status: 200, description: 'Lista de historiales' })
  async findAll() {
    return this.historyPackageService.findAll();
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar historial por ID' })
  @ApiParam({ name: 'id', type: Number })
  @ApiBody({ type: updateHistoryPkgDto })
  @ApiResponse({ status: 200, description: 'Historial actualizado' })
  async updateHistoryPkg(
    @Param('id') id,
    @Body() UpdateHistoryPkgDto: updateHistoryPkgDto,
  ) {
    return this.historyPackageService.updateHistory(id, UpdateHistoryPkgDto);
  }
  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar historial por ID' })
  @ApiParam({ name: 'id', type: Number })
  @ApiResponse({ status: 200, description: 'Historial eliminado' })
  async deleteHistory(@Param('id') id) {
    return this.historyPackageService.delete(id);
  }
}
