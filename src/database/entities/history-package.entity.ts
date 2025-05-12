import {
  PrimaryGeneratedColumn,
  Column,
  Entity,
  ManyToOne,
  PrimaryColumn,
  JoinColumn,
} from 'typeorm';
import { Package } from './package.entity';
import { Branch } from './branch.entity';

@Entity('History_Package')
export class HistoryPackage {
  @PrimaryGeneratedColumn()
  history_id!: number; //check

  @PrimaryColumn({ type: 'varchar', length: 25 })
  tracking_number!: string;

  @Column({ type: 'int' })
  branches_id!: number;

  @Column({ type: 'timestamp' })
  date!: Date; //check

  @Column({
    type: 'enum',
    enum: ['received', 'in transit', 'delivered', 'cancelled'],
    default: 'received',
  })
  status!: string; //check

  @Column()
  description!: string; //check

  @Column({ nullable: true })
  partial_cost?: number; //check

  @ManyToOne(() => Package)
  @JoinColumn({
    name: 'tracking_number',
    referencedColumnName: 'tracking_number',
  })
  package!: Package; //check

  @ManyToOne(() => Branch)
  @JoinColumn({ name: 'branches_id' })
  branch!: Branch; //check
}
