import {
  Body,
  Controller,
  Get,
  HttpCode,
  Param,
  Post,
  Session,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { CreateUserDto } from './dtos/create-user.dto';
import { CurrentUser } from 'src/decoraters/current-user.decorater';
import { User } from 'src/users/users.entity';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Get('/whoami')
  whoAmI(@CurrentUser() user: User) {
    return user;
  }

  @Post('/register')
  async register(
    @Body() { email, password }: CreateUserDto,
    @Session() session: any,
  ) {
    const user = await this.authService.register(email, password);
    session.userId = user.id;
    return user;
  }

  @Post('/login')
  @HttpCode(200)
  async login(
    @Body() { email, password }: CreateUserDto,
    @Session() session: any,
  ) {
    const user = await this.authService.login(email, password);
    session.userId = user.id;
    return user;
  }

  @Post('/signout')
  SignOut(@Session() session: any) {
    session.userId = null;
  }
}
