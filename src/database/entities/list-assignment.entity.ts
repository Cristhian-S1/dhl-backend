import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToMany,
  JoinColumn,
  OneToOne,
} from 'typeorm';
import {
  ASSIGNMENT_STATUS,
  AssignmentStatus,
} from 'src/common/constants/assignment.constants';
import { User } from './user.entity';
import { DeliveryVan } from './delivery-van.entity';
import { Package } from './package.entity';
import { Journey } from './journey.entity';
import { Branch } from './branch.entity';

@Entity('list_assignments')
export class ListAssignment {
  @PrimaryGeneratedColumn()
  assignment_id!: number;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'courier_id', referencedColumnName: 'user_id' })
  courier!: User;

  @ManyToOne(() => DeliveryVan)
  @JoinColumn({ name: 'van_id', referencedColumnName: 'van_id' })
  van!: DeliveryVan;

  @ManyToOne(() => Branch)
  @JoinColumn({ name: 'branch_id', referencedColumnName: 'branch_id' })
  branch!: Branch;

  @Column({
    type: 'enum',
    enum: ASSIGNMENT_STATUS,
    default: ASSIGNMENT_STATUS[0],
  })
  status!: AssignmentStatus;

  @Column({ type: 'timestamp' })
  created_at!: Date;

  @Column({ type: 'timestamp', nullable: true })
  completed_at!: Date;

  @OneToMany(() => Package, (pkg) => pkg.assignment)
  packages!: Package[];

  @OneToOne(() => Journey, (journey) => journey.assignment)
  journey!: Journey;
}
