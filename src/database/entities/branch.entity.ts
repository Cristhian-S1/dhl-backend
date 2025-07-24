import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { DeliveryVan } from './delivery-van.entity';
import { Route } from './route.entity';
import { Package } from './package.entity';
import { PackageHistory } from './package-history.entity';
import { ListAssignment } from './list-assignment.entity';
import { ApiProperty } from '@nestjs/swagger';

@Entity('branches')
export class Branch {
  @ApiProperty({ example: 1, description: 'ID único de la sucursal' })
  @PrimaryGeneratedColumn()
  branch_id!: number;

  @ApiProperty({
    example: 'Sucursal Centro',
    description: 'Nombre de la sucursal',
  })
  @Column({ type: 'varchar' })
  name!: string;

  @ApiProperty({
    example: 'Av. Principal 123',
    description: 'Dirección física completa',
  })
  @Column({ type: 'varchar' })
  address!: string;

  @ApiProperty({ example: 'Ecuador', description: 'País de ubicación' })
  @Column({ type: 'varchar' })
  country!: string;

  @ApiProperty({
    example: '08:00:00',
    description: 'Hora de apertura en formato HH:mm:ss',
  })
  @Column({ type: 'time' })
  open_time!: string;

  @ApiProperty({
    example: '18:00:00',
    description: 'Hora de cierre en formato HH:mm:ss',
  })
  @Column({ type: 'time' })
  close_time!: string;

  @ApiProperty({
    example: true,
    description: 'Indica si la sucursal está activa',
    default: true,
  })
  @Column({ type: 'boolean', default: true })
  isActive?: boolean;

  @ApiProperty({
    type: () => DeliveryVan,
    isArray: true,
    description: 'Vans asignadas a esta sucursal',
  })
  @OneToMany(() => DeliveryVan, (van) => van.branch)
  vans!: DeliveryVan[];

  @ApiProperty({
    type: () => Route,
    isArray: true,
    description: 'Rutas que parten de esta sucursal',
  })
  @OneToMany(() => Route, (route) => route.origin)
  originRoutes!: Route[];

  @ApiProperty({
    type: () => Route,
    isArray: true,
    description: 'Rutas que llegan a esta sucursal',
  })
  @OneToMany(() => Route, (route) => route.destination)
  destinationRoutes!: Route[];

  @ApiProperty({
    type: () => Package,
    isArray: true,
    description: 'Paquetes enviados desde esta sucursal',
  })
  @OneToMany(() => Package, (pkg) => pkg.origin_branch)
  originPackages!: Package[];

  @ApiProperty({
    type: () => Package,
    isArray: true,
    description: 'Paquetes destinados a esta sucursal',
  })
  @OneToMany(() => Package, (pkg) => pkg.destination_branch)
  destinationPackages!: Package[];

  @ApiProperty({
    type: () => PackageHistory,
    isArray: true,
    description: 'Historial de paquetes asociados',
  })
  @OneToMany(() => PackageHistory, (history) => history.branch)
  packageHistories!: PackageHistory[];

  @ApiProperty({
    type: () => ListAssignment,
    isArray: true,
    description: 'Asignaciones de esta sucursal',
  })
  @OneToMany(() => ListAssignment, (assignment) => assignment.branch)
  assignments!: ListAssignment[];
}
