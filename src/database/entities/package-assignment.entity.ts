
import {
  Entity,
  Column,
  ManyToOne,
  OneToMany,
  JoinColumn,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { User } from './user.entity';
import { DeliveryVans } from './delivery-van.entity';
import { Package } from './package.entity';


@Entity('PackageList_Assignment')
export class PackageListAssignment {
  @PrimaryGeneratedColumn({ type: 'int' })
  assignment_id!: number;

  @Column({ type: 'int' }) // Ya no es @PrimaryColumn
  couriers_id!: number;

  @Column({ type: 'int' })
  assigned_at!: number;

  @Column({
    type: 'enum',
    enum: ['creado', 'en progreso', 'terminado'],
    default: 'creado',
  })
  status!: string;

  @Column({ type: 'int' })
  van_id!: number;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'couriers_id', referencedColumnName: 'user_id' })
  courier!: User;

  @ManyToOne(() => DeliveryVans)
  @JoinColumn({ name: 'van_id', referencedColumnName: 'van_id' })
  van!: DeliveryVans;

  @OneToMany(() => Package, (pkg) =>
  pkg.assignment)
  package!: Package;

  //AGREGAR CLAVE PRIMARIA COMO FORANEA DE ROUTES, relacion
  // entre 3 entidades debiles heredan sus propiedades
}
