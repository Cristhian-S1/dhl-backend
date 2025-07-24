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
import { ApiProperty } from '@nestjs/swagger';

@Entity('package_history')
export class PackageHistory {
  @ApiProperty({ example: 1, description: 'ID único del registro histórico' })
  @PrimaryGeneratedColumn()
  history_id!: number;

  @ApiProperty({ type: () => Package, description: 'Paquete asociado' })
  @ManyToOne(() => Package)
  @JoinColumn({ name: 'package_id', referencedColumnName: 'package_id' })
  package!: Package;

  @ApiProperty({
    type: () => Branch,
    description: 'Sucursal donde se registró el evento',
  })
  @ManyToOne(() => Branch)
  @JoinColumn({ name: 'branch_id', referencedColumnName: 'branch_id' })
  branch!: Branch;

  @ApiProperty({
    enum: PACKAGE_HISTORY_STATUS,
    example: 'delivered',
    description: 'Estado registrado',
  })
  @Column({
    type: 'enum',
    enum: PACKAGE_HISTORY_STATUS,
    default: PACKAGE_HISTORY_STATUS[0],
  })
  status!: PackageHistoryStatus;

  @ApiProperty({
    example: '2025-07-25T12:00:00Z',
    description: 'Fecha y hora del evento',
  })
  @Column({ type: 'timestamp' })
  date!: Date;

  @ApiProperty({
    example: 5.75,
    description: 'Costo parcial asociado al evento',
  })
  @Column({ type: 'float' })
  partial_cost!: number;
}
