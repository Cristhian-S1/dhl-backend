import { Test, TestingModule } from '@nestjs/testing';
import { PackageAssignmentService } from './package-assignment.service';

describe('PackageAssignmentService', () => {
  let service: PackageAssignmentService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [PackageAssignmentService],
    }).compile();

    service = module.get<PackageAssignmentService>(PackageAssignmentService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
