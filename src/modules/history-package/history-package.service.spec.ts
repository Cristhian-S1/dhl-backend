import { Test, TestingModule } from '@nestjs/testing';
import { HistoryPackageService } from './history-package.service';

describe('HistoryPackageService', () => {
  let service: HistoryPackageService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [HistoryPackageService],
    }).compile();

    service = module.get<HistoryPackageService>(HistoryPackageService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
