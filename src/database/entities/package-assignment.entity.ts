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

  @Column({ type: 'int' })
  assigned_at!: number;

  @Column({ type: 'int' })
  van_id!: number;

  // Relaciones
  @ManyToOne(() => User, (user) => user.packageAssignments, {
    onDelete: 'SET NULL',
    nullable: true,
  })
  @JoinColumn({ name: 'couriers_id', referencedColumnName: 'user_id' })
  courier!: User;

  @ManyToOne(() => DeliveryVans)
  @JoinColumn({ name: 'van_id', referencedColumnName: 'van_id' })
  van!: DeliveryVans;

  @OneToMany(() => Package, (pkg) => pkg.assignment)
  packages!: Package;

  // Hook para realizar validaciones antes de insertar
  @BeforeInsert()
  validateAssignment() {
    if (this.status === 'terminado' && this.packages.length === 0) {
      throw new Error('No puede tener asignaciones sin paquetes');
    }
  }
}
