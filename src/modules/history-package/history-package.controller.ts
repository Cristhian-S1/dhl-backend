import { Controller,Patch, Post, UseGuards, Body, Get, Param, Delete } from '@nestjs/common';
import { HistoryPackageService } from './history-package.service';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { newHistoryPackageDto } from './dto/create-history-package.dto';
import { Roles } from 'src/common/decorators/roles.decorator';
import { updateHistoryPkgDto } from './dto/update-history-package.dto';
@Controller('history-package')
export class HistoryPackageController {
  constructor(private readonly historyPackageService: HistoryPackageService) {}

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  async createRoute(@Body() newHistoryPackageDto: newHistoryPackageDto) {
    return this.historyPackageService.createhistoryPackage(
      newHistoryPackageDto,
    );
  }
  @Get(':id')
  async findOne(@Param('id') id: number) {
    return this.historyPackageService.findOne(id);
  }
  @Get()
  async findAll() {
    return this.historyPackageService.findAll();
  }

  @Patch(':id')
  async updateHistoryPkg(@Param("id") id, @Body() UpdateHistoryPkgDto: updateHistoryPkgDto) {
    return this.historyPackageService.updateHistory;
  }
  @Delete(":id")
  async deleteHistory(@Param("id") id ){
    return this.historyPackageService.delete;
  }
}
