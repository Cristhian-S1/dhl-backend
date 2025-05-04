import {
  Entity,
  PrimaryColumn,
  Column,
  ManyToOne,
  JoinColumn,
  PrimaryGeneratedColumn,
  OneToMany,
  OneToOne,
} from 'typeorm';
import { User } from './user.entity';
import { DeliveryVans } from './delivery-van.entity';
import { Journeys } from './journeys.entity';
import { Package } from './package.entity';

@Entity('PackageList_Assignment')
export class PackageListAssignment {
  @PrimaryColumn({ type: 'int' })
  assignment_id!: number;

  @PrimaryColumn({ type: 'int' }) // Ya no es @PrimaryColumn
  couriers_id!: number;

  @Column({ type: 'int' })
  assigned_at!: number;

  @Column({
    type: 'enum',
    enum: ['creado', 'en progreso', 'terminado'],
    default: 'creado',
  })
  status!: string;

  //Relaciones

  @ManyToOne(() => User)
  @JoinColumn({ name: 'couriers_id', referencedColumnName: 'user_id' })
  courier!: User;

  @ManyToOne(() => DeliveryVans, { nullable: true })
  @JoinColumn({ name: 'van_id', referencedColumnName: 'van_id' })
  van?: DeliveryVans;

  @OneToMany(() => Package, (pkg) => pkg.assignment)
  package?: Package[];

  //Para no molestar a Journeys por el momento
  /* 
    @OneToOne(() => Journeys, (journeys) => journeys.assignment)
  journeys?: Journeys[];
  */
}
