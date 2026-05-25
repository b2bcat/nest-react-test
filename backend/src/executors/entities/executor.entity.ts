import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('executors')
export class Executor {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'full_name', length: 200, unique: true })
  fullName!: string;

  @Column({ name: 'sort_order', type: 'smallint', default: 0 })
  sortOrder!: number;

  @Column({ name: 'is_active', default: true })
  isActive!: boolean;
}
