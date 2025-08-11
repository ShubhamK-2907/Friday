import { Controller, Get, UseGuards } from '@nestjs/common';
import { UsersService } from "./users.service";
import { FirebaseAuthGuard } from "../auth/firebase-auth.guard";
import { GetFirebaseUser } from "../auth/get-user.decorator";

@Controller('users')
@UseGuards(FirebaseAuthGuard)
export class UsersController {
    constructor(private readonly usersService: UsersService) {}

    @Get('me')
    @UseGuards(FirebaseAuthGuard)
    async getMe(@GetFirebaseUser() firebaseUser: any) {
        return this.usersService.findOrCreate(
            firebaseUser.uid,
            firebaseUser.email,
            firebaseUser.name,
        );
    }
}