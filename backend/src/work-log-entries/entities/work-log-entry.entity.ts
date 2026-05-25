import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { WorkType } from '../../work-types/entities/work-type.entity';

@Entity('work_log_entries')
export class WorkLogEntry {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'performed_on', type: 'date' })
  performedOn!: string;

  @Column({ name: 'work_type_id', type: 'uuid' })
  workTypeId!: string;

  @ManyToOne(() => WorkType, (wt) => wt.entries, { eager: true })
  @JoinColumn({ name: 'work_type_id' })
  workType!: WorkType;

  @Column({ type: 'decimal', precision: 12, scale: 3 })
  volume!: string;

  @Column({ length: 32 })
  unit!: string;

  @Column({ name: 'executor_name', length: 200 })
  executorName!: string;

  @Column({ name: 'created_by_id', type: 'uuid' })
  createdById!: string;

  @ManyToOne(() => User, (u) => u.entries)
  @JoinColumn({ name: 'created_by_id' })
  createdBy!: User;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt!: Date;
}
