import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('measurement_units')
export class MeasurementUnit {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ length: 32, unique: true })
  name!: string;

  @Column({ name: 'sort_order', type: 'smallint', default: 0 })
  sortOrder!: number;

  @Column({ name: 'is_active', default: true })
  isActive!: boolean;
}
