import {
  PACKAGE_STATUS,
  PackageStatus,
} from 'src/common/constants/package.constants';
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToMany,
  JoinColumn,
  BeforeInsert,
} from 'typeorm';
import { User } from './user.entity';
import { Branch } from './branch.entity';
import { ListAssignment } from './list-assignment.entity';
import { PackageHistory } from './package-history.entity';
import { nanoid } from 'nanoid';

@Entity('packages')
export class Package {
  @PrimaryGeneratedColumn()
  package_id!: number;

  @Column({ type: 'varchar', unique: true })
  tracking_number!: string;

  @Column({ type: 'float' })
  weight!: number;

  @Column({ type: 'float' })
  height!: number;

  @Column({ type: 'float' })
  length!: number;

  @Column({ type: 'enum', enum: PACKAGE_STATUS, default: PACKAGE_STATUS[0] })
  status!: PackageStatus;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'sender_id', referencedColumnName: 'user_id' })
  sender!: User;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'receiver_id', referencedColumnName: 'user_id' })
  receiver!: User;

  @ManyToOne(() => Branch)
  @JoinColumn({ name: 'origin_id', referencedColumnName: 'branch_id' })
  origin_branch!: Branch;

  @ManyToOne(() => Branch)
  @JoinColumn({ name: 'destination_id', referencedColumnName: 'branch_id' })
  destination_branch!: Branch;

  @ManyToOne(() => ListAssignment, { nullable: true })
  @JoinColumn({ name: 'assignment_id', referencedColumnName: 'assignment_id' })
  assignment!: ListAssignment | null;

  @OneToMany(() => PackageHistory, (history) => history.package)
  history!: PackageHistory[];

  @BeforeInsert()
  generateTrackingNumber() {
    this.tracking_number = `PKG-${nanoid(15).toUpperCase()}`;
  }
}
