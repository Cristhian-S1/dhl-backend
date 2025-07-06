import { Module } from '@nestjs/common';
import { HistoryPackageService } from './history-package.service';
import { HistoryPackageController } from './history-package.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Package } from 'src/database/entities/package.entity';
import { PackageHistory } from 'src/database/entities/package-history.entity';
import { Branch } from 'src/database/entities/branch.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Package, PackageHistory, Branch])],
  controllers: [HistoryPackageController],
  providers: [HistoryPackageService],
  exports: [HistoryPackageService],
})
export class HistoryPackageModule {}
