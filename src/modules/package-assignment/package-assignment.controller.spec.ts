import { Test, TestingModule } from '@nestjs/testing';
import { PackageListAssignmentController } from './package-assignment.controller';
import { PackageListAssignmentService } from './package-assignment.service';

describe('PackageAssignmentController', () => {
  let controller: PackageListAssignmentController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [PackageListAssignmentController],
      providers: [PackageListAssignmentService],
    }).compile();

    controller = module.get<PackageListAssignmentController>(PackageListAssignmentController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
