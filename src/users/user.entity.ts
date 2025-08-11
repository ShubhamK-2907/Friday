import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany, VersionColumn } from 'typeorm';
import {Task} from "../tasks/task.entity";

@Entity()
export class User {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    // We are storing the firebase uid so we don't store passwords
    @Column({ unique: true })
    firebaseUid: string;

    @Column({ unique: true })
    email: string;

    @Column({ nullable: true })
    displayName?: string;

    @OneToMany(() => Task, (task) => task.owner)
    tasks: Task[];

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;

    //Used for conflict detection - OCC
    @VersionColumn()
    version: number;
}