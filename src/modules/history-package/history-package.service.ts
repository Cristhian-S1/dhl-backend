import {
  HttpException,
  HttpStatus,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { HistoryPackage } from 'src/database/entities/history-package.entity';
import { Repository } from 'typeorm';
import { newHistoryPackageDto } from './dto/create-history-package.dto';
import { Branch } from 'src/database/entities/branch.entity';
import { Package } from 'src/database/entities/package.entity';
import { updateHistoryPkgDto } from './dto/update-history-package.dto';
import { error } from 'console';
@Injectable()
export class HistoryPackageService {
  constructor(
    @InjectRepository(HistoryPackage)
    private historyPackageRepository: Repository<HistoryPackage>,

    @InjectRepository(Branch)
    private branchRepository: Repository<Branch>,

    @InjectRepository(Package)
    private packageRepository: Repository<Package>,
  ) {}

  async createhistoryPackage(
    newHistoryPackageDto: newHistoryPackageDto,
  ): Promise<HistoryPackage> {
    const findBranch = await this.branchRepository.findOne({
      where: [
        { branches_id: newHistoryPackageDto.branches_id },
        { isActive: true },
      ],
    });
    const findPackage = await this.packageRepository.findOne({
      where: [{ tracking_number: newHistoryPackageDto.tracking_number }],
    });
    if (!findBranch) {
      throw new NotFoundException('No es un sucursal valida');
    }

    if (!findPackage) {
      throw new NotFoundException('No existe el paquete');
    }
    const newHistPkg = this.historyPackageRepository.create({
      ...newHistoryPackageDto,
      branch: findBranch,
      package: findPackage,
    });
    return await this.historyPackageRepository.save(newHistPkg);
  }

  async findOne(id: number): Promise<HistoryPackage> {
    const history = await this.historyPackageRepository.findOne({
      where: { history_id: id },
    });
    if (!history) {
      throw new HttpException(
        'No existe el historial del paquete ',
        HttpStatus.BAD_REQUEST,
      );
    }
    return history;
  }
  async findAllByTrackingNumber(trackingNumber:string ): Promise<HistoryPackage[]> {
    return await this.historyPackageRepository.find({
      where: { tracking_number : trackingNumber },
    });
  }

  async findAll(): Promise<HistoryPackage[]> {
    return await this.historyPackageRepository.find({});
  }

  async updateHistory(
    id: number,
    updateHistoryPkgDto: updateHistoryPkgDto,
  ): Promise<HistoryPackage> {
    const upHistPkg = await this.historyPackageRepository.findOne({
      where: { history_id: id },
    });

    if (!upHistPkg) {
      throw new HttpException(
        'El historial no fue encontrado',
        HttpStatus.BAD_REQUEST,
      );
    }

    if (updateHistoryPkgDto.date !== undefined)
      upHistPkg.date = updateHistoryPkgDto.date;
    if (updateHistoryPkgDto.description !== undefined)
      upHistPkg.description = updateHistoryPkgDto.description;
    if (updateHistoryPkgDto.partial_cost !== undefined)
      upHistPkg.partial_cost = updateHistoryPkgDto.partial_cost;
    if (updateHistoryPkgDto.status !== undefined)
      upHistPkg.status = updateHistoryPkgDto.status;

    await this.historyPackageRepository.save(upHistPkg);

    const updatedPkg = await this.historyPackageRepository.findOne({
      where: { history_id: id },
      relations: ['branch', 'package'],
    });

    if (!updatedPkg) {
      throw new HttpException(
        'No se pudo obtener el historial actualizado',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }

    return updatedPkg;
  }
  async delete(id: number) {
    const deleteHistory = await this.historyPackageRepository.findOne({
      where: { history_id: id },
    });
    if (!deleteHistory) {
      throw new HttpException(
        'No se encontro un historial del paquete con ese id',
        HttpStatus.BAD_REQUEST,
      );
    }
    await this.historyPackageRepository.delete({ history_id: id });
    return 'se ha eliminado de forma correcta el historial de paquete';
  }
}
