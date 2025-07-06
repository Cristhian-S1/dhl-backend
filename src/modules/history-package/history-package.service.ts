import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreatePackageHistoryDto } from './dto/create-history-package.dto';
import { PackageHistory } from 'src/database/entities/package-history.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Branch } from 'src/database/entities/branch.entity';
import { Repository } from 'typeorm';
import { Package } from 'src/database/entities/package.entity';
import { UpdatePackageHistoryDto } from './dto/update-history-package.dto';

@Injectable()
export class HistoryPackageService {
  constructor(
    @InjectRepository(PackageHistory)
    private historyRepo: Repository<PackageHistory>,
    @InjectRepository(Branch)
    private branchRepo: Repository<Branch>,
    @InjectRepository(Package)
    private packageRepo: Repository<Package>,
  ) {}

  async createHistory(dto: CreatePackageHistoryDto): Promise<PackageHistory> {
    const pkg = await this.packageRepo.findOne({
      where: { package_id: dto.package_id },
    });
    if (!pkg) throw new NotFoundException('Paquete no encontrado');

    const branch = await this.branchRepo.findOne({
      where: { branch_id: dto.branch_id, isActive: true },
    });
    if (!branch) throw new NotFoundException('Sucursal no encontrada');

    const history = this.historyRepo.create({
      package: pkg,
      branch: branch,
      status: dto.status,
      date: dto.date ?? new Date(),
      partial_cost: dto.partial_cost,
    });

    return this.historyRepo.save(history);
  }

  async findByTrackingNumber(tracking: string): Promise<PackageHistory[]> {
    const pkg = await this.packageRepo.findOne({
      where: { tracking_number: tracking },
    });

    if (!pkg) throw new NotFoundException('Paquete no encontrado');

    return this.historyRepo.find({
      where: { package: { package_id: pkg.package_id } },
      relations: ['branch'],
      order: { date: 'ASC' },
    });
  }

  async findOneByTrackingAndId(
    tracking: string,
    id: number,
  ): Promise<PackageHistory> {
    const history = await this.historyRepo.findOne({
      where: { history_id: id },
      relations: ['package', 'branch'],
    });

    if (!history) {
      throw new NotFoundException('Historial no encontrado');
    }

    if (history.package.tracking_number !== tracking) {
      throw new BadRequestException(
        'El historial no pertenece al paquete con ese tracking number',
      );
    }

    return history;
  }

  async updateHistory(
    id: number,
    dto: UpdatePackageHistoryDto,
  ): Promise<PackageHistory> {
    const history = await this.historyRepo.findOne({
      where: { history_id: id },
      relations: ['package', 'branch'],
    });
    if (!history) throw new NotFoundException('Historial no encontrado');

    if (dto.status) history.status = dto.status;
    if (dto.date) history.date = dto.date;
    if (dto.partial_cost !== undefined) history.partial_cost = dto.partial_cost;

    return this.historyRepo.save(history);
  }

  async removeHistory(id: number): Promise<{ msg: string }> {
    const history = await this.historyRepo.findOne({
      where: { history_id: id },
    });
    if (!history) throw new NotFoundException('Historial no encontrado');

    await this.historyRepo.remove(history);
    return { msg: 'History remove' };
  }
}
