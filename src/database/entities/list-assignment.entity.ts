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
import { ApiProperty } from '@nestjs/swagger';

@Entity('list_assignments')
export class ListAssignment {
  @ApiProperty({ example: 1, description: 'ID único de la asignación' })
  @PrimaryGeneratedColumn()
  assignment_id!: number;

  @ApiProperty({ type: () => User, description: 'Repartidor asignado' })
  @ManyToOne(() => User)
  @JoinColumn({ name: 'courier_id', referencedColumnName: 'user_id' })
  courier!: User;

  @ApiProperty({ type: () => DeliveryVan, description: 'Van asignada' })
  @ManyToOne(() => DeliveryVan)
  @JoinColumn({ name: 'van_id', referencedColumnName: 'van_id' })
  van!: DeliveryVan;

  @ApiProperty({ type: () => Branch, description: 'Sucursal asociada' })
  @ManyToOne(() => Branch)
  @JoinColumn({ name: 'branch_id', referencedColumnName: 'branch_id' })
  branch!: Branch;

  @ApiProperty({
    enum: ASSIGNMENT_STATUS,
    example: 'pending',
    description: 'Estado actual de la asignación',
  })
  @Column({
    type: 'enum',
    enum: ASSIGNMENT_STATUS,
    default: ASSIGNMENT_STATUS[0],
  })
  status!: AssignmentStatus;

  @ApiProperty({
    example: '2025-07-25T08:00:00Z',
    description: 'Fecha y hora de creación',
  })
  @Column({ type: 'timestamp' })
  created_at!: Date;

  @ApiProperty({
    example: '2025-07-25T18:00:00Z',
    description: 'Fecha y hora de completado',
    nullable: true,
  })
  @Column({ type: 'timestamp', nullable: true })
  completed_at!: Date;

  @ApiProperty({
    type: () => Package,
    isArray: true,
    description: 'Paquetes asignados',
  })
  @OneToMany(() => Package, (pkg) => pkg.assignment)
  packages!: Package[];

  @ApiProperty({
    type: () => Journey,
    description: 'Journey asociado',
    nullable: true,
  })
  @OneToOne(() => Journey, (journey) => journey.assignment)
  journey!: Journey;
}
