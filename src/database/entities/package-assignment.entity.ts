import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  OneToMany,
  PrimaryColumn,
} from 'typeorm';
import { User } from './user.entity';
import { DeliveryVans } from './delivery-van.entity';
import { Package } from './package.entity';

@Entity('packagelist_assignment')
export class PackageListAssignment {
  @PrimaryGeneratedColumn({ type: 'int' })
  assignment_id!: number;

  @PrimaryColumn({ type: 'int' }) // Ya no es @PrimaryColumn
  couriers_id!: number | null;

  @Column({ type: 'timestamp' })
  assigned_at!: Date;

  @Column({
    type: 'enum',
    enum: ['creado', 'en progreso', 'terminado'],
    default: 'creado',
  })
  status!: string;

  @Column({ type: 'int' })
  van_id!: number;

  // Relaciones
  @ManyToOne(() => User)
  @JoinColumn({ name: 'couriers_id', referencedColumnName: 'user_id' })
  courier!: User;

  @ManyToOne(() => DeliveryVans, { nullable: true })
  @JoinColumn({ name: 'van_id', referencedColumnName: 'van_id' })
  van?: DeliveryVans;

  @OneToMany(() => Package, (pkg) => pkg.assignment)
  packages?: Package[];

}
