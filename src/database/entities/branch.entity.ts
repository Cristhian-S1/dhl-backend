import { ApiProperty } from '@nestjs/swagger';
import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { DeliveryVans } from './delivery-van.entity';
import { Route } from './route.entity';

@Entity('Branches')
export class Branch {
  //Clave primaria autogenerada
  @ApiProperty({ example: 1, description: 'ID único de la sucursal' })
  @PrimaryGeneratedColumn({ type: 'int' })
  branches_id!: number;

  //Atributos
  @ApiProperty({
    example: 'Av. Principal 123',
    description: 'Dirección de la sucursal',
  })
  @Column({ type: 'varchar', length: 255 })
  address!: string;

  @ApiProperty({
    example: 'Chile',
    description: 'País de la sucursal',
  })
  @Column({ type: 'varchar', length: 255 })
  country!: string;

  @ApiProperty({
    example: 'Sucursal Central',
    description: 'Nombre de la sucursal',
  })
  @Column({ type: 'varchar', length: 255 })
  name!: string;

  @ApiProperty({ example: '08:00', description: 'Hora de apertura (HH:MM)' })
  @Column({ type: 'time' })
  open_time!: string;

  @ApiProperty({ example: '18:00', description: 'Hora de cierre (HH:MM)' })
  @Column({ type: 'time' })
  close_time!: string;

  @ApiProperty({
    example: true,
    description: 'Indica si la sucursal está activa',
  })
  @Column({ type: 'boolean', default: true })
  isActive!: boolean;

  //Relaciones
  @OneToMany(() => DeliveryVans, (van) => van.branches)
  vans?: DeliveryVans[]; //Puede no tener vans

  @OneToMany(() => Route, (route) => route.startBranch)
  startRoutes?: Route[];

  @OneToMany(() => Route, (route) => route.endBranch)
  endRoutes?: Route[];
}
