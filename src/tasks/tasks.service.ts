import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { Task, TaskStatus } from './task.entity';
import { User } from '../users/user.entity';

@Injectable()
export class TasksService {
    constructor(
        @InjectRepository(Task) private readonly tasksRepo: Repository<Task>,
        @InjectRepository(User) private readonly usersRepo: Repository<User>,
    ) {}

    async createTask(ownerId: string, title: string, description?: string) {
        const owner = await this.usersRepo.findOne({ where: { id: ownerId } });
        if (!owner) throw new NotFoundException('Owner not found');

        const task = this.tasksRepo.create({ owner, title, description });
        return await this.tasksRepo.save(task);
    }

    async updateTask(taskId: string, userId: string, updates: Partial<Task>) {
        const task = await this.tasksRepo.findOne({
            where: { id: taskId },
            relations: ['owner'],
        });
        if (!task) throw new NotFoundException('Task not found');
        if (task.owner.id !== userId) throw new ForbiddenException('Not allowed');

        Object.assign(task, updates);
        return await this.tasksRepo.save(task);
    }

    async deleteTask(taskId: string, userId: string) {
        const task = await this.tasksRepo.findOne({
            where: { id: taskId },
            relations: ['owner'],
        });
        if (!task) throw new NotFoundException('Task not found');
        if (task.owner.id !== userId) throw new ForbiddenException('Not allowed');

        await this.tasksRepo.remove(task);
        return { deleted: true };
    }

    async getUserTasks(userId: string) {
        return await this.tasksRepo.find({
            where: [{ owner: { id: userId } }, { sharedWith: { id: userId } }],
            relations: ['owner', 'sharedWith'],
        });
    }

    async shareTask(taskId: string, ownerId: string, shareWithUserIds: string[]) {
        const task = await this.tasksRepo.findOne({
            where: { id: taskId },
            relations: ['owner', 'sharedWith'],
        });
        if (!task) throw new NotFoundException('Task not found');
        if (task.owner.id !== ownerId) throw new ForbiddenException('Not allowed');

        const usersToShare = await this.usersRepo.find({
            where: { id: In(shareWithUserIds) },
        });

        task.sharedWith = [...task.sharedWith, ...usersToShare];
        return await this.tasksRepo.save(task);
    }
}