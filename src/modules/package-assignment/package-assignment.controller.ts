import { Controller } from '@nestjs/common';
import { PackageAssignmentService } from './package-assignment.service';

@Controller('package-assignment')
export class PackageAssignmentController {
  constructor(private readonly packageAssignmentService: PackageAssignmentService) {}
}


/*  
POST /PACKAGE-ASSIGNMENT 
GET ALL
GET ID 
PATCH ID
DELETE ID
*/