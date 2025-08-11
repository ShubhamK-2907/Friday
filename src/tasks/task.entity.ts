import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    ManyToOne,
    ManyToMany,
    JoinTable,
    CreateDateColumn,
    UpdateDateColumn,
    VersionColumn,
} from 'typeorm';
import { User } from '../users/user.entity';


export type TaskStatus = 'open' | 'in_progress' | 'done';

@Entity()
export class Task {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column()
    title: string;

    @Column({ nullable: true, type: 'text' })
    description?: string;

    @ManyToOne(() => User, (user) => user.tasks, { onDelete: 'CASCADE' })
    owner: User;

    @ManyToMany(() => User)
    @JoinTable({
        name: 'task_shares',
        joinColumn: { name: 'task_id', referencedColumnName: 'id' },
        inverseJoinColumn: { name: 'user_id', referencedColumnName: 'id' },
    })
    sharedWith: User[];

    @Column({ default: 'open' })
    status: TaskStatus;

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;

    @VersionColumn()
    version: number;
}