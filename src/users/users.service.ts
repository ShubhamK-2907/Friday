import {Injectable, NotFoundException, UnauthorizedException} from '@nestjs/common';
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from 'typeorm';
import { User } from './user.entity';

@Injectable()
export class UsersService {
    constructor(@InjectRepository(User) private readonly userRepo: Repository<User>) {}

    async findOrCreate(firebaseUid: string, email: string, displayName?: string) {
        let user = await this.userRepo.findOne({ where: { firebaseUid } });
        if (!user) {
            user = this.userRepo.create({ firebaseUid, email, displayName });
            await this.userRepo.save(user);
        }
        return user;
    }


    async findById(id: string) {
        const user = await this.userRepo.findOne({ where: { id } });
        if(!user) throw new NotFoundException('User not found');

        return user;
    }

    async findByFirebaseUid(firebaseUid: string){
        return await this.userRepo.findOne({ where: { firebaseUid } });
    }
}