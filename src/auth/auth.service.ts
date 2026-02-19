import {
  BadRequestException,
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { randomBytes, scrypt as _scrypt } from 'crypto';
import { promisify } from 'util';
import { User } from 'src/users/users.entity';

const scrypt = promisify(_scrypt);

@Injectable()
export class AuthService {
  constructor(@InjectRepository(User) private repo: Repository<User>) {}
  private find(email: string) {
    return this.repo.find({ where: { email } });
  }

  private create(email: string, password: string) {
    // creating an instance of user entity
    // why we are creating the entity instance
    // is because sometime we have validation inside entity
    // and if we dont create the instance then no error will pop
    const user = this.repo.create({ email, password });
    // saving the user to db
    return this.repo.save(user);
    // console.log
  }
  findOne(id: number) {
    if (!id) throw new BadRequestException('user id is not define');
    return this.repo.findOne({ where: { id } });
  }

  async register(email: string, password: string) {
    const users = await this.find(email);

    if (users.length) {
      throw new ConflictException('email in use');
    }
    const salt = randomBytes(8).toString('hex');
    const hash = (await scrypt(password, salt, 32)) as Buffer;
    const result = salt + '.' + hash.toString('hex');

    const user = await this.create(email, result);

    return user;
  }

  async login(email: string, password: string) {
    const [user] = await this.find(email);
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const [salt, storedHashed] = user.password.split('.');

    const hash = (await scrypt(password, salt, 32)) as Buffer;

    if (hash.toString('hex') !== storedHashed) {
      throw new UnauthorizedException('Invalid credentials');
    }

    return user;
  }
}
