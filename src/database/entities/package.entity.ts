import {
  PACKAGE_STATUS,
  PackageStatus,
} from 'src/common/constants/package.constants';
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
import { Branch } from './branch.entity';
import { ListAssignment } from './list-assignment.entity';
import { PackageHistory } from './package-history.entity';
import { nanoid } from 'nanoid';
import { ApiProperty } from '@nestjs/swagger';

@Entity('packages')
export class Package {
  @ApiProperty({ example: 1, description: 'ID único del paquete' })
  @PrimaryGeneratedColumn()
  package_id!: number;

  @ApiProperty({
    example: 'PKG-ABC123XYZ456',
    description: 'Número de seguimiento único',
  })
  @Column({ type: 'varchar', unique: true })
  tracking_number!: string;

  @ApiProperty({ example: 2.5, description: 'Peso en kilogramos' })
  @Column({ type: 'float' })
  weight!: number;

  @ApiProperty({ example: 30.0, description: 'Altura en centímetros' })
  @Column({ type: 'float' })
  height!: number;

  @ApiProperty({ example: 40.0, description: 'Longitud en centímetros' })
  @Column({ type: 'float' })
  length!: number;

  @ApiProperty({
    enum: PACKAGE_STATUS,
    example: 'in transit',
    description: 'Estado actual del paquete',
  })
  @Column({ type: 'enum', enum: PACKAGE_STATUS, default: PACKAGE_STATUS[0] })
  status!: PackageStatus;

  @ApiProperty({ type: () => User, description: 'Usuario remitente' })
  @ManyToOne(() => User)
  @JoinColumn({ name: 'sender_id', referencedColumnName: 'user_id' })
  sender!: User;

  @ApiProperty({ type: () => User, description: 'Usuario destinatario' })
  @ManyToOne(() => User)
  @JoinColumn({ name: 'receiver_id', referencedColumnName: 'user_id' })
  receiver!: User;

  @ApiProperty({ type: () => Branch, description: 'Sucursal de origen' })
  @ManyToOne(() => Branch)
  @JoinColumn({ name: 'origin_id', referencedColumnName: 'branch_id' })
  origin_branch!: Branch;

  @ApiProperty({ type: () => Branch, description: 'Sucursal de destino' })
  @ManyToOne(() => Branch)
  @JoinColumn({ name: 'destination_id', referencedColumnName: 'branch_id' })
  destination_branch!: Branch;

  @ApiProperty({
    type: () => ListAssignment,
    nullable: true,
    description: 'Asignación asociada',
  })
  @ManyToOne(() => ListAssignment, { nullable: true })
  @JoinColumn({ name: 'assignment_id', referencedColumnName: 'assignment_id' })
  assignment!: ListAssignment | null;

  @ApiProperty({
    type: () => PackageHistory,
    isArray: true,
    description: 'Historial de estados del paquete',
  })
  @OneToMany(() => PackageHistory, (history) => history.package)
  history!: PackageHistory[];

  @BeforeInsert()
  generateTrackingNumber() {
    this.tracking_number = `PKG-${nanoid(15).toUpperCase()}`;
  }
}
