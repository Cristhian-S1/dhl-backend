/* eslint-disable prettier/prettier */
/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */

import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  UseGuards,
  Req,
  Patch,
} from '@nestjs/common';
import { PackageService } from './package.service';
import { CreatePackageDto } from './dto/create-package.dto';
import { Roles } from 'src/common/decorators/roles.decorator';
import {
  ApiOperation,
  ApiResponse,
  ApiTags,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { Request } from 'express';
import { UpdateAssignmentDto } from './dto/update-assignment.dto';

@ApiTags('Packages')
@ApiBearerAuth() // Para indicar que se necesita token JWT en Swagger UI
@Controller('package')
export class PackageController {
  constructor(private readonly packageService: PackageService) {}

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('client')
  @ApiOperation({ summary: 'Create a new package (Client only)' })
  @ApiResponse({ status: 201, description: 'Package successfully created' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - Role mismatch' })
  create(@Body() dto: CreatePackageDto, @Req() req: Request) {
    const user = req.user as any;
    return this.packageService.create({ ...dto, sender_id: user.user_id });
  }

  @Get()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('client')
  @ApiOperation({
    summary: 'Get package history for the logged-in user (sent and received)',
  })
  @ApiResponse({ status: 200, description: 'Package history retrieved' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  getUserPackageHistory(@Req() req: Request) {
    const user = req.user as any;
    return this.packageService.getUserPackageHistory(user.user_id);
  }

  @Get('assignment/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('courier')
  @ApiOperation({ summary: 'Get packages by assignment ID' })
  @ApiResponse({
    status: 200,
    description: 'Packages assigned to a courier retrieved',
  })
  @ApiResponse({ status: 404, description: 'Assignment not found' })
  getByAssignment(@Param('id') id: number) {
    return this.packageService.findByAssignmentId(id);
  }

  @Get('unassigned')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @ApiOperation({ summary: 'Get packages without assignment' })
  @ApiResponse({ status: 200, description: 'Unassigned packages retrieved' })
  getUnassignedPackages() {
    return this.packageService.findUnassignedPackages();
  }

  @Patch(':id/assign')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @ApiOperation({
    summary: 'Assign or unassign a package from an assignment (nullable)',
  })
  @ApiResponse({
    status: 200,
    description: 'Package assignment updated or removed',
  })
  updateAssignmentNullable(
    @Param('id') trackingNumber: string,
    @Body() updateAssignmentDto: UpdateAssignmentDto, // Aquí usas el DTO
  ) {
    return this.packageService.updateAssignment(
      trackingNumber,
      updateAssignmentDto.assignment_id ?? null,
    );
  }
}
