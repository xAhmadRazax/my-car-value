import {
  Body,
  Controller,
  Get,
  HttpCode,
  Param,
  Post,
  Session,
  UseGuards,
  // UseInterceptors,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { CreateUserDto } from './dtos/create-user.dto';
import { CurrentUser } from '../decoraters/current-user.decorater';
import { User } from '../users/users.entity';
import { Serialize } from '../interceptors/serialize.interceptor';
import { UserDto } from '../users/dtos/user.dto';
import { AuthGuard } from '../guard/auth.guard';
// import { CurrentUSerInterceptor } from 'src/interceptors/current-user.interceptor';

@Controller('auth')
@Serialize(UserDto)

// @UseInterceptors(CurrentUSerInterceptor)
export class AuthController {
  constructor(private authService: AuthService) {}

  @Get('/whoami')
  @UseGuards(AuthGuard)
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
