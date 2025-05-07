import { Entity, Column, OneToMany, PrimaryColumn } from 'typeorm';
import { PackageListAssignment } from './package-assignment.entity';
import { JourneyRoute } from './journey-route.entity';
import { Notification } from './notifications.entity';
import { ApiProperty } from '@nestjs/swagger';

@Entity('Journeys')
export class Journeys {
  //Clave parcial
  @ApiProperty({ example: 10, description: 'ID del viaje' })
  @PrimaryColumn({ type: 'int' })
  journeys_id!: number;

  //Compuesta de PackageListAssignment
  @ApiProperty({ example: 2, description: 'ID de la asignación' })
  @PrimaryColumn({ type: 'int' })
  assignment_id!: number;

  @ApiProperty({ example: 3, description: 'ID del mensajero' })
  @PrimaryColumn({ type: 'int' })
  couriers_id!: number;

  //Atributos
  @ApiProperty({
    example: '2023-10-25T08:00:00Z',
    description: 'Fecha y hora de inicio',
  })
  @Column({ type: 'timestamp' })
  start_time!: Date;

  @ApiProperty({
    example: 'en progreso',
    enum: ['en progreso', 'terminado'],
    description: 'Estado del viaje',
  })
  @Column({
    type: 'enum',
    enum: ['en progreso', 'terminado'],
    default: 'en progreso',
  })
  status!: 'en progreso' | 'terminado';

  @ApiProperty({
    example: '2023-10-25T10:00:00Z',
    description: 'Fecha y hora de fin',
    required: false,
  })
  @Column({ type: 'timestamp', nullable: true })
  end_time?: Date;

  //Relaciones
  @OneToMany(() => JourneyRoute, (journey_route) => journey_route.journey)
  journey_routes?: JourneyRoute[];

  @OneToMany(() => Notification, (notification) => notification.journey)
  notifications?: Notification[];

  //Para no tener que crear un registro de package-assignment
  /*
  //@PrimaryColumn({ type: 'int' })
  //assignment_id!: number;

  //@PrimaryColumn({ type: 'int' })
  //couriers_id!: number;

    //Doble name porque esas claves componen a la FK
     @OneToOne(() => PackageListAssignment)
  @JoinColumn([
    { name: 'assignment_id', referencedColumnName: 'assignment_id' },
    { name: 'couriers_id', referencedColumnName: 'couriers_id' },
  ])
  assignment!: PackageListAssignment;*/
}
