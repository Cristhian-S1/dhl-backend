import { Test, TestingModule } from '@nestjs/testing';
import { HistoryPackageController } from './history-package.controller';
import { HistoryPackageService } from './history-package.service';

describe('HistoryPackageController', () => {
  let controller: HistoryPackageController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [HistoryPackageController],
      providers: [HistoryPackageService],
    }).compile();

    controller = module.get<HistoryPackageController>(HistoryPackageController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
