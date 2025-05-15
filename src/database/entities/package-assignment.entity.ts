import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToMany,
  JoinColumn
} from 'typeorm';
import { User } from './user.entity';
import { Package } from './package.entity';
import { DeliveryVans } from './delivery-van.entity';

@Entity('PackageList_Assignment')
export class PackageListAssignment {
  @PrimaryGeneratedColumn({ type: 'int' })
  assignment_id!: number;

  @Column({
    type: 'enum',
    enum: ['creado', 'en progreso', 'terminado'],
    default: 'creado',
  })
  status!: string;

  @Column({ type: 'int' })
  couriers_id!: number;

  @Column({ type: 'timestamp' })
  assigned_at!: Date;

  // asi se asigna assigned_at: new Date(),
  @Column({ type: 'int' })
  van_id!: number;

  // Relaciones
  @ManyToOne(() => User, (user) => user.packageAssignments, {
    onDelete: 'SET NULL',
    nullable: true,
  })
  @JoinColumn({ name: 'couriers_id', referencedColumnName: 'user_id' })
  courier!: User;

  @ManyToOne(() => DeliveryVans, (van) => van.assignments)
  @JoinColumn({ name: 'van_id', referencedColumnName: 'van_id' })
  van!: DeliveryVans;


  @OneToMany(() => Package, (pkg) => pkg.assignment)
  packages!: Package[];

}
