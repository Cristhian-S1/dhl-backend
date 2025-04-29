/* eslint-disable prettier/prettier */
import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateBranchDto } from './dto/create-branch.dto';
import { UpdateBranchDto } from './dto/update-branch.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Branch } from 'src/database/entities/branch.entity';
import { Repository } from 'typeorm';

@Injectable()
export class BranchService {
  constructor(
    @InjectRepository(Branch)
    private branchRepository: Repository<Branch>,
  ) {}

  async create(createBranchDto: CreateBranchDto): Promise<Branch> {
    //validar hora
    if (createBranchDto.open_time >= createBranchDto.close_time) {
      throw new BadRequestException(
        'close_time must be greater than open_time',
      );
    }

    //verificar duplicados
    const branchExists = await this.branchRepository.findOne({
      where: {
        name: createBranchDto.name,
        address: createBranchDto.address,
        country: createBranchDto.country,
      },
    });

    if (branchExists) {
      throw new ConflictException(
        'There is already a branch with this name, address and country',
      );
    }

    const newBranch = this.branchRepository.create(createBranchDto);
    return await this.branchRepository.save(newBranch);
  }

  async findAll(): Promise<Branch[]> {
    return await this.branchRepository.find();
  }

  async findOne(id: number): Promise<Branch> {
    const branch = await this.branchRepository.findOne({
      where: { branches_id: id },
    });
    if (!branch) {
      throw new NotFoundException(`Branch with ID ${id} not found`);
    }
    return branch;
  }

  async update(id: number, updateBranchDto: UpdateBranchDto): Promise<Branch | null> {
    // vaalidar si existe
    const existingBranch = await this.branchRepository.findOneBy({
      branches_id: id,
    });
    if (!existingBranch) {
      throw new NotFoundException(`Branch with ID ${id} not found`);
    }

    // validar horas
    if (updateBranchDto.open_time || updateBranchDto.close_time) {
      const open = updateBranchDto.open_time || existingBranch.open_time;
      const close = updateBranchDto.close_time || existingBranch.close_time;

      if (open >= close) {
        throw new BadRequestException(
          'close_time must be greater than open_time',
        );
      }
    }

    // verificar duplicados de nombre y dirección
    if (
      updateBranchDto.name ||
      updateBranchDto.address ||
      updateBranchDto.country
    ) {
      const duplicate = await this.branchRepository.findOne({
        where: {
          name: updateBranchDto.name || existingBranch.name,
          address: updateBranchDto.address || existingBranch.address,
          country: updateBranchDto.country || existingBranch.country,
        },
      });

      if (duplicate && duplicate.branches_id !== id) {
        throw new ConflictException(
          'There is already a branch with this name, address and country',
        );
      }
    }

    await this.branchRepository.update(id, updateBranchDto);
    return this.branchRepository.findOneBy({ branches_id: id });
  }

  async remove(id: number): Promise<string> {
    const branch = await this.branchRepository.delete({
      branches_id: id,
    });

    if (branch.affected === 0) {
      throw new NotFoundException(`Branch with ID ${id} not found`);
    }

    return `Branch with ID ${id} has been successfully deleted`;
  }
}
