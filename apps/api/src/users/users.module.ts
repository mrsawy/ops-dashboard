import { Module } from '@nestjs/common';
import { UsersService } from '@/users/application/services/users.service';
import { UserRepository } from '@/users/persistence/repositories/user.repository';

@Module({ providers: [UserRepository, UsersService], exports: [UsersService] })
export class UsersModule {}
