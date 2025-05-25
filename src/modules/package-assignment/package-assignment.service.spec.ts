import { Test, TestingModule } from '@nestjs/testing';
import { PackageListAssignmentService } from './package-assignment.service';

describe('PackageAssignmentService', () => {
  let service: PackageListAssignmentService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [PackageListAssignmentService],
    }).compile();

    service = module.get<PackageListAssignmentService>(PackageListAssignmentService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
