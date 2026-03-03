import {
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  Injectable,
} from '@nestjs/common';
import { Observable } from 'rxjs';

import { UsersService } from 'src/users/users.service';

@Injectable()
export class CurrentUSerInterceptor implements NestInterceptor {
  constructor(private userService: UsersService) {}

  async intercept(context: ExecutionContext, next: CallHandler<any>) {
    const request = context.switchToHttp().getRequest();
    const { userId } = request.session;
    if (userId) {
      console.log(userId, 'id');
      const user = await this.userService.findOne(userId as number);
      console.log(user, 'user');
      request.currentUser = user;
    }

    return next.handle();
  }
}
