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

@Entity('packagelist_assignment')
export class PackageListAssignment {
  @PrimaryGeneratedColumn({ type: 'int' })
  assignment_id!: number;

  @Column({
    type: 'enum',
    enum: ['creado', 'en progreso', 'terminado'],
    default: 'creado',
  })
  status!: string;

  @Column({ type: 'int' , nullable: true })
  couriers_id!: number | null;

  @Column({ type: 'timestamp' })
  assigned_at!: Date;

  @Column({ type: 'int', nullable: true })
  van_id!: number | null;


  // Relaciones
  @ManyToOne(() => User, (user) => user.packageAssignments, {
    onDelete: 'SET NULL',
    nullable: true,
  })
  @JoinColumn({ name: 'couriers_id', referencedColumnName: 'user_id' })
  courier!: User;

  @ManyToOne(() => DeliveryVans, (van) => van.assignments, {
    nullable: true,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'van_id', referencedColumnName: 'van_id' })
  van!: DeliveryVans;



  @OneToMany(() => Package, (pkg) => pkg.assignment)
  packages!: Package[];

}
