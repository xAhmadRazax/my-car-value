import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from './auth.service';
import { UsersService } from '../users/users.service';

import { scrypt as _scrypt } from 'crypto';
import { promisify } from 'util';

const scrypt = promisify(_scrypt);

// describe('AuthService', () => {
//   let service: AuthService;

//   beforeEach(async () => {
//     const module: TestingModule = await Test.createTestingModule({
//       providers: [AuthService],
//     }).compile();

//     service = module.get<AuthService>(AuthService);
//   });

//   it('should be defined', () => {
//     expect(service).toBeDefined();
//   });
// });

import { getRepositoryToken } from '@nestjs/typeorm';
import { User } from '../users/users.entity';
import { register } from 'module';

describe('AuthService', () => {
  let service: AuthService;
  let fakeUserService: Partial<UsersService>;
  const users: User[] = [];
  beforeEach(async () => {
    fakeUserService = {
      find: jest.fn().mockImplementation((email: string) => {
        const filteredUser = users.filter(
          (user) => user.email.toLowerCase() === email.toLowerCase(),
        );
        return Promise.resolve(filteredUser);
      }),
      create: jest
        .fn()
        .mockImplementation(async (email: string, password: string) => {
          const user = {
            id: Math.floor(Math.random() * 999999),
            email,
            password,
          };
          users.push(user);
          return Promise.resolve(user);
        }),
    };
    const module = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: UsersService,
          useValue: fakeUserService,
          //  {

          // find: jest.fn().mockResolvedValue([]),
          // create: jest.fn().mockImplementation((user) => user),
          // save: jest.fn().mockImplementation((user) => user),
          // },
        },
      ],
    }).compile();

    service = module.get(AuthService);
  });

  it('can create an instance of auth service', () => {
    expect(service).toBeDefined();
  });

  it('create a new user with salt and hashed password', async () => {
    const user = await service.register('fake@fake.com', 'fakefake');
    expect(user?.password).not.toEqual('fakefake');

    const [salt, hash] = user.password.split('.');
    expect(salt).toBeDefined();
    expect(hash).toBeDefined();
  });

  it('thrown error if email is already taken', async () => {
    await service.register('fake1@fake.com', 'fakefake');
    await expect(
      service.register('fake1@fake.com', 'fakefake'),
    ).rejects.toThrow();
  });

  it('throws if signin is called with unused email', async () => {
    await expect(service.login('fake5@fake.com', 'fakefake')).rejects.toThrow(
      'Invalid credentials',
    );
  });

  it('thrown if signin is called with wrong password', async () => {
    await expect(
      service.login('fake@fake.com', 'wrongpassword'),
    ).rejects.toThrow('Invalid credentials');
  });

  it('does not throw if user exists', async () => {
    const user = await service.login('fake@fake.com', 'fakefake');
    expect(user).toBeDefined();
  });
});
