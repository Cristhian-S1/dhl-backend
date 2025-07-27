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
  /*se crea un historial para el paquete */
  async createHistory(dto: CreatePackageHistoryDto): Promise<PackageHistory> {
    /*se valida la existencia del paquete */
    const pkg = await this.packageRepo.findOne({
      where: { package_id: dto.package_id },
    });
    if (!pkg) throw new NotFoundException('Paquete no encontrado');

    /*se valida la existencia del oficina */
    const branch = await this.branchRepo.findOne({
      where: { branch_id: dto.branch_id, isActive: true },
    });
    if (!branch) throw new NotFoundException('Sucursal no encontrada');

    /*se genera y guarda el historial para un paquete */
    const history = this.historyRepo.create({
      package: pkg,
      branch: branch,
      status: dto.status,
      date: dto.date ?? new Date(),
      partial_cost: dto.partial_cost,
    });

    return this.historyRepo.save(history);
  }

  /*encontar el historial del paquete por numero de seguimiento */
  async findByTrackingNumber(tracking: string): Promise<PackageHistory[]> {
    const pkg = await this.packageRepo.findOne({
      where: { tracking_number: tracking },
    });

    /*el paquete no existe */
    if (!pkg) throw new NotFoundException('Paquete no encontrado');

    return this.historyRepo.find({
      where: { package: { package_id: pkg.package_id } },
      relations: ['branch'],
      order: { date: 'ASC' },
    });
  }

  /*encontrar un historial de un paquete numero de seguimiento */
  async findOneByTrackingAndId(
    tracking: string,
    id: number,
  ): Promise<PackageHistory> {
    /*si no existe el historial */
    const history = await this.historyRepo.findOne({
      where: { history_id: id },
      relations: ['package', 'branch'],
    });

    if (!history) {
      throw new NotFoundException('Historial no encontrado');
    }

    /*si no pertenece a ese numero de seguimiento */
    if (history.package.tracking_number !== tracking) {
      throw new BadRequestException(
        'El historial no pertenece al paquete con ese tracking number',
      );
    }
    /*retorna la informacion del historial */
    return history;
  }

  /*actualiza informacion del historial */
  async updateHistory(
    id: number,
    dto: UpdatePackageHistoryDto,
  ): Promise<PackageHistory> {
    const history = await this.historyRepo.findOne({
      where: { history_id: id },
      relations: ['package', 'branch'],
    });
    /*si no existe se lanza una excepcion */
    if (!history) throw new NotFoundException('Historial no encontrado');

    /*si se incluyen los datos se actualiza */
    if (dto.status) history.status = dto.status;
    if (dto.date) history.date = dto.date;
    if (dto.partial_cost !== undefined) history.partial_cost = dto.partial_cost;

    /*retorna el historial del paquete actualizado */
    return this.historyRepo.save(history);
  }

  /*se elimina algun registro del historial de paquetes */
  async removeHistory(id: number): Promise<{ msg: string }> {
    /*busca el registro */
    const history = await this.historyRepo.findOne({
      where: { history_id: id },
    });
    /* si no existe lanza una excepcion  */
    if (!history) throw new NotFoundException('Historial no encontrado');

    /*elimina el registro y envia un mensaje de la correcta eliminacion */
    await this.historyRepo.remove(history);
    return { msg: 'History remove' };
  }
}
