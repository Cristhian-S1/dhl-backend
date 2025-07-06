import {
  PACKAGE_HISTORY_STATUS,
  PackageHistoryStatus,
} from 'src/common/constants/package.constants';
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Package } from './package.entity';
import { Branch } from './branch.entity';

@Entity('package_history')
export class PackageHistory {
  @PrimaryGeneratedColumn()
  history_id!: number;

  @ManyToOne(() => Package)
  @JoinColumn({ name: 'package_id', referencedColumnName: 'package_id' })
  package!: Package;

  @ManyToOne(() => Branch)
  @JoinColumn({ name: 'branch_id', referencedColumnName: 'branch_id' })
  branch!: Branch;

  @Column({
    type: 'enum',
    enum: PACKAGE_HISTORY_STATUS,
    default: PACKAGE_HISTORY_STATUS[0],
  })
  status!: PackageHistoryStatus;

  @Column({ type: 'timestamp' })
  date!: Date;

  @Column({ type: 'float' })
  partial_cost!: number;
}
