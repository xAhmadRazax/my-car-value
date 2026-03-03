import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from 'src/users/users.entity';
import { APP_INTERCEPTOR } from '@nestjs/core';

import { CurrentUSerInterceptor } from 'src/interceptors/current-user.interceptor';
import { UsersModule } from 'src/users/users.module';

@Module({
  imports: [TypeOrmModule.forFeature([User]), UsersModule],
  controllers: [AuthController],
  providers: [
    AuthService,
    { provide: APP_INTERCEPTOR, useClass: CurrentUSerInterceptor },
  ],
})
export class AuthModule {}
