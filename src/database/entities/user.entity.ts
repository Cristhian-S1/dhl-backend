// src/database/entities/user.entity.ts
import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { USER_ROLES, UserRole } from 'src/common/constants/roles.constant';
import { ListAssignment } from './list-assignment.entity';
import { Package } from './package.entity';
import { Notification } from './notification.entity';
import { ApiProperty } from '@nestjs/swagger';

@Entity('users')
export class User {
  @ApiProperty({ example: 1, description: 'ID único del usuario' })
  @PrimaryGeneratedColumn()
  user_id!: number;

  @ApiProperty({ example: 'usuario@correo.com', description: 'Email único' })
  @Column({ type: 'varchar' })
  email!: string;

  @ApiProperty({
    example: 'hashedpassword123',
    description: 'Contraseña hasheada',
  })
  @Column({ type: 'varchar', select: true })
  password!: string;

  @ApiProperty({ example: 'Juan', description: 'Nombre del usuario' })
  @Column({ type: 'varchar' })
  firstName!: string;

  @ApiProperty({ example: 'Pérez', description: 'Apellido del usuario' })
  @Column({ type: 'varchar' })
  lastName!: string;

  @ApiProperty({
    example: '+593991234567',
    description: 'Teléfono en formato internacional',
  })
  @Column({ type: 'varchar' })
  phone!: string;

  @ApiProperty({
    enum: USER_ROLES,
    example: 'courier',
    description: 'Rol del usuario en el sistema',
  })
  @Column({ type: 'enum', enum: USER_ROLES, default: USER_ROLES[0] })
  role?: UserRole;

  @ApiProperty({
    example: true,
    description: 'Indica si el usuario está activo',
    default: true,
  })
  @Column({ type: 'boolean', default: true })
  isActive?: boolean;

  @ApiProperty({
    type: () => ListAssignment,
    isArray: true,
    description: 'Asignaciones como repartidor',
  })
  @OneToMany(() => ListAssignment, (assignment) => assignment.courier)
  assignments!: ListAssignment[];

  @ApiProperty({
    type: () => Package,
    isArray: true,
    description: 'Paquetes enviados',
  })
  @OneToMany(() => Package, (pkg) => pkg.sender)
  sentPackages!: Package[];

  @ApiProperty({
    type: () => Package,
    isArray: true,
    description: 'Paquetes recibidos',
  })
  @OneToMany(() => Package, (pkg) => pkg.receiver)
  receiverPackages!: Package[];

  @ApiProperty({
    type: () => Notification,
    isArray: true,
    description: 'Notificaciones recibidas',
  })
  @OneToMany(() => Notification, (notification) => notification.user)
  notifications!: Notification[];
}
