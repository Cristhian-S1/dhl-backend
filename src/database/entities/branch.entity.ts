/* eslint-disable prettier/prettier */

import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('Branches')
export class Branch {
  @PrimaryGeneratedColumn({ type: 'int' })
  branches_id!: number;

  @Column({ type: 'varchar', length: 255 })
  address!: string;

  @Column({ type: 'varchar', length: 255 })
  open_time!: string;

  @Column({ type: 'varchar', length: 255 })
  close_time!: string;

  @Column({ type: 'varchar', length: 255 })
  name!: string;
}
