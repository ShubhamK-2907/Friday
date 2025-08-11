import {Body, Controller, Delete, Get, NotFoundException, Param, Patch, Post, UseGuards} from '@nestjs/common';
import { TasksService } from './tasks.service';
import { FirebaseAuthGuard } from '../auth/firebase-auth.guard';
import { GetFirebaseUser } from '../auth/get-user.decorator';
import { UsersService } from '../users/users.service';
import { User} from "../users/user.entity";

@Controller('tasks')
@UseGuards(FirebaseAuthGuard)
export class TasksController {
    constructor(
        private readonly tasksService: TasksService,
        private readonly usersService: UsersService,
    ) {}

    private async getCurrentUser(firebaseUser: any): Promise<User> {
        const user = await this.usersService.findByFirebaseUid(firebaseUser.uid);
        if (!user) {
            throw new NotFoundException('User not found');
        }
        return user;
    }

    @Post()
    async createTask(
        @GetFirebaseUser() firebaseUser: any,
        @Body() dto: { title: string; description?: string }
    ) {
        const user = await this.getCurrentUser(firebaseUser);
        return this.tasksService.createTask(user.id, dto.title, dto.description);
    }

    @Patch(':id')
    async updateTask(
        @GetFirebaseUser() firebaseUser: any,
        @Param('id') taskId: string,
        @Body() updates: any,
    ) {
        const user = await this.getCurrentUser(firebaseUser);
        return this.tasksService.updateTask(taskId, user.id, updates);
    }

    @Delete(':id')
    async deleteTask(
        @GetFirebaseUser() firebaseUser: any,
        @Param('id') taskId: string
    ) {
        const user = await this.getCurrentUser(firebaseUser);
        return this.tasksService.deleteTask(taskId, user.id);
    }

    @Get()
    async getTasks(@GetFirebaseUser() firebaseUser: any) {
        const user = await this.getCurrentUser(firebaseUser);
        return this.tasksService.getUserTasks(user.id);
    }

    @Post(':id/share')
    async shareTask(
        @GetFirebaseUser() firebaseUser: any,
        @Param('id') taskId: string,
        @Body() body: { userIds: string[] },
    ) {
        const user = await this.getCurrentUser(firebaseUser);
        return this.tasksService.shareTask(taskId, user.id, body.userIds);
    }
}