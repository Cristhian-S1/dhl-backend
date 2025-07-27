import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Branch } from 'src/database/entities/branch.entity';
import { Route } from 'src/database/entities/route.entity';
import { Repository } from 'typeorm';
import { UpdateBranchDto } from './dto/update-branch.dto';
import { CreateBranchDto } from './dto/create-branch.dto';
import { ListAssignment } from 'src/database/entities/list-assignment.entity';
import { ListAssignmentService } from '../list-assignment/list-assignment.service';

@Injectable()
export class BranchService {
  constructor(
    @InjectRepository(Branch)
    private readonly branchRepo: Repository<Branch>,
    @InjectRepository(Route)
    private readonly routeRepo: Repository<Route>,
    @InjectRepository(ListAssignment)
    private readonly assignmentRepo: Repository<ListAssignment>,
    private readonly listAssignmentService: ListAssignmentService,
  ) {}

  async create(dto: CreateBranchDto): Promise<Branch> {
    // Validación de horarios: apertura debe ser antes de cierre
    if (dto.open_time >= dto.close_time) {
      throw new BadRequestException(
        'La hora de cierre debe ser posterior a la de apertura',
      );
    }
    // Verificar duplicados: misma combinación de nombre/dirección/país activa
    const exists = await this.branchRepo.findOne({
      where: {
        name: dto.name,
        address: dto.address,
        country: dto.country,
        isActive: true,
      },
    });

    if (exists) {
      throw new ConflictException(
        'Ya existe una sucursal activa con los mismos datos',
      );
    }
    // Crear nueva sucursal con estado activo por defecto
    const newBranch = this.branchRepo.create(dto);
    return await this.branchRepo.save(newBranch);
  }

  async findAll(): Promise<Branch[]> {
    // Obtener solo sucursales activas
    return await this.branchRepo.find({
      where: { isActive: true },
    });
  }

  async findOne(id: number): Promise<Branch> {
    // Buscar sucursal activa por ID
    const branch = await this.branchRepo.findOne({
      where: { branch_id: id, isActive: true },
    });

    if (!branch) {
      throw new NotFoundException(`Sucursal con ID ${id} no encontrada`);
    }

    return branch;
  }

  async update(id: number, dto: UpdateBranchDto): Promise<Branch> {
    // Solo se pueden actualizar sucursales activas
    const branch = await this.branchRepo.findOneBy({ branch_id: id });

    if (!branch || !branch.isActive) {
      throw new ForbiddenException(
        `No se puede actualizar una sucursal inactiva`,
      );
    }
    // Validar horarios actualizados
    const open = dto.open_time ?? branch.open_time;
    const close = dto.close_time ?? branch.close_time;

    if (open >= close) {
      throw new BadRequestException(
        'La hora de cierre debe ser posterior a la de apertura',
      );
    }
    // Verificar duplicados con los nuevos datos
    const isDuplicate = await this.branchRepo.findOne({
      where: {
        name: dto.name ?? branch.name,
        address: dto.address ?? branch.address,
        country: dto.country ?? branch.country,
        isActive: true,
      },
    });
    // Evitar conflicto con otra sucursal existente
    if (isDuplicate && isDuplicate.branch_id !== id) {
      throw new ConflictException(
        'Ya existe una sucursal activa con los mismos datos',
      );
    }
    // Actualizar campos
    Object.assign(branch, dto);
    return await this.branchRepo.save(branch);
  }

  async remove(id: number): Promise<{ msg: string }> {
    // Soft delete: marcar como inactivo en lugar de borrar físicamente
    const branch = await this.branchRepo.findOne({
      where: { branch_id: id, isActive: true },
    });

    if (!branch) {
      throw new NotFoundException(
        `Sucursal con ID ${id} no encontrada o ya está inactiva.`,
      );
    }

    // Desactivar la sucursal
    branch.isActive = false;
    await this.branchRepo.save(branch);

    // Desactivar rutas relacionadas (origen o destino)
    await this.routeRepo
      .createQueryBuilder()
      .update()
      .set({ isActive: false })
      .where('origin_id = :id OR destination_id = :id', { id })
      .andWhere('isActive = true')
      .execute();

    // Buscar asignaciones pendientes de esta branch
    const assignments = await this.assignmentRepo.find({
      where: { branch: { branch_id: id }, status: 'pending' },
    });

    let deletedCount = 0;
    for (const assignment of assignments) {
      // Eliminar asignaciones pendientes y sus paquetes asociados
      await this.listAssignmentService.deleteAssignment(
        assignment.assignment_id,
      );
      deletedCount++;
    }

    return {
      msg: `Sucursal ${id} desactivada. Se eliminaron ${deletedCount} listas pendientes y sus paquetes.`,
    };
  }
}
