/* eslint-disable prettier/prettier */
import { Column, Entity, ManyToOne, PrimaryColumn, JoinColumn } from 'typeorm';
import { Package } from './package.entity';
import { Route } from './route.entity';

@Entity('History_Package')
export class HistoryPackage {
  @PrimaryColumn({ type: 'int' })
  history_id!: number;

  @PrimaryColumn({ type: 'varchar', length: 25 })
  tracking_number!: string;

  @Column()
  routes_id!: number;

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

  @ManyToOne(() => Package)
  @JoinColumn({
    name: 'tracking_number',
    referencedColumnName: 'tracking_number',
  })
  package!: Package;

  @ManyToOne(() => Route)
  @JoinColumn({ name: 'routes_id' })
  route!: Route;
}
