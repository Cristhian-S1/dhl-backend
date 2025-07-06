import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
} from '@nestjs/common';
import { HistoryPackageService } from './history-package.service';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { CreatePackageHistoryDto } from './dto/create-history-package.dto';
import { UpdatePackageHistoryDto } from './dto/update-history-package.dto';

@ApiTags('Package History')
@Controller('history-package')
export class HistoryPackageController {
  constructor(private readonly historyPackageService: HistoryPackageService) {}

  @Post()
  @ApiOperation({ summary: 'Crear historial de paquete' })
  @ApiResponse({ status: 201, description: 'Historial creado correctamente' })
  create(@Body() dto: CreatePackageHistoryDto) {
    return this.historyPackageService.createHistory(dto);
  }

  @Get('tracking/:tracking')
  @ApiOperation({ summary: 'Seguimiento de paquete por tracking number' })
  @ApiResponse({ status: 200, description: 'Historial del paquete encontrado' })
  async findByTracking(@Param('tracking') tracking: string) {
    return this.historyPackageService.findByTrackingNumber(tracking);
  }

  @Get('tracking/:tracking/:history_id')
  @ApiOperation({
    summary: 'Obtener detalle de un historial por tracking y ID',
  })
  @ApiResponse({
    status: 200,
    description: 'Historial encontrado y validado con tracking',
  })
  async findOneByTrackingAndId(
    @Param('tracking') tracking: string,
    @Param('history_id', ParseIntPipe) id: number,
  ) {
    return this.historyPackageService.findOneByTrackingAndId(tracking, id);
  }

  @Patch(':history-id')
  @ApiOperation({ summary: 'Actualizar historial de paquete' })
  @ApiResponse({
    status: 200,
    description: 'Historial actualizado correctamente',
  })
  update(
    @Param('history_id', ParseIntPipe) id: number,
    @Body() dto: UpdatePackageHistoryDto,
  ) {
    return this.historyPackageService.updateHistory(id, dto);
  }

  @Delete(':history_id')
  @ApiOperation({ summary: 'Eliminar historial de paquete' })
  @ApiResponse({
    status: 200,
    description: 'Historial eliminado correctamente',
  })
  remove(@Param('history_id', ParseIntPipe) id: number) {
    return this.historyPackageService.removeHistory(id);
  }
}
