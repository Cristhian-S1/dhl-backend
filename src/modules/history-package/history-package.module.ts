import { Module } from '@nestjs/common';
import { HistoryPackageService } from './history-package.service';
import { HistoryPackageController } from './history-package.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { HistoryPackage } from 'src/database/entities/history-package.entity';
import { Branch } from 'src/database/entities/branch.entity';
import { Package } from 'src/database/entities/package.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Branch, HistoryPackage,Package])],
  controllers: [HistoryPackageController],
  providers: [HistoryPackageService],
})
export class HistoryPackageModule {}
