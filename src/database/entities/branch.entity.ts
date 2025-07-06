import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { DeliveryVan } from './delivery-van.entity';
import { Route } from './route.entity';
import { Package } from './package.entity';
import { PackageHistory } from './package-history.entity';
import { ListAssignment } from './list-assignment.entity';

@Entity('branches')
export class Branch {
  @PrimaryGeneratedColumn()
  branch_id!: number;

  @Column({ type: 'varchar' })
  name!: string;

  @Column({ type: 'varchar' })
  address!: string;

  @Column({ type: 'varchar' })
  country!: string;

  @Column({ type: 'time' })
  open_time!: string;

  @Column({ type: 'time' })
  close_time!: string;

  @Column({ type: 'boolean', default: true })
  isActive?: boolean;

  @OneToMany(() => DeliveryVan, (van) => van.branch)
  vans!: DeliveryVan[];

  @OneToMany(() => Route, (route) => route.origin)
  originRoutes!: Route[];

  @OneToMany(() => Route, (route) => route.destination)
  destinationRoutes!: Route[];

  @OneToMany(() => Package, (pkg) => pkg.origin_branch)
  originPackages!: Package[];

  @OneToMany(() => Package, (pkg) => pkg.destination_branch)
  destinationPackages!: Package[];

  @OneToMany(() => PackageHistory, (history) => history.branch)
  packageHistories!: PackageHistory[];

  @OneToMany(() => ListAssignment, (assignment) => assignment.branch)
  assignments!: ListAssignment[];
}
