import { Column, Entity, ManyToOne, PrimaryColumn, JoinColumn } from 'typeorm';
import { Package } from './package.entity';
import { Branch } from './branch.entity';

@Entity('History_Package')
export class HistoryPackage {
  @PrimaryColumn({ type: 'int' })
  history_id!: number;

  @PrimaryColumn({ type: 'varchar', length: 25 })
  tracking_number!: string;

  @Column({ type: 'int' })
  branches_id!: number;

  @Column({ type: 'timestamp' })
  date!: Date;

  @Column({
    type: 'enum',
    enum: ['received', 'in transit', 'delivered', 'cancelled'],
    default: 'received',
  })
  status!: string;

  @Column()
  description!: string;

  @Column({ nullable: true })
  partial_cost?: number;

  @ManyToOne(() => Package, { nullable: false })
  @JoinColumn({
    name: 'has',
    referencedColumnName: 'tracking_number',
  })
  package!: Package;

  @ManyToOne(() => Branch, { nullable: false })
  @JoinColumn({ name: 'covers', referencedColumnName: 'branches_id' })
  branch!: Branch;
}
