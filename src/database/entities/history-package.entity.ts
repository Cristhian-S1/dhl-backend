/* eslint-disable prettier/prettier */
import { Column, Entity, ManyToOne, PrimaryColumn, JoinColumn } from 'typeorm';
import { Package } from './package.entity';
import { Route } from './route.entity';

export enum PackageHistoryStatus {
  RECIBIDO = 'Recibido',
  EN_TRANSITO = 'En tránsito',
  ENTREGADO = 'Entregado',
  CANCELADO = 'Cancelado',
}

@Entity('History_Package')
export class HistoryPackage {
  @PrimaryColumn({ type: 'int' })
  history_id!: number;

  @PrimaryColumn({ type: 'int' })
  package_id!: number;

  @ManyToOne(() => Package)
  @JoinColumn({ name: 'package_id' })
  package!: Package;

  @ManyToOne(() => Route)
  @JoinColumn({ name: 'routes_id' })
  route!: Route;

  @Column({ type: 'timestamp' })
  date!: Date;

  @Column({
    type: 'enum',
    enum: PackageHistoryStatus,
    default: PackageHistoryStatus.RECIBIDO,
  })
  status!: PackageHistoryStatus;

  @Column()
  description!: string;

  @Column({ nullable: true })
  partial_cost?: number;
}
