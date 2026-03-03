import { Test, TestingModule } from '@nestjs/testing';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { NotFoundException } from '@nestjs/common';

describe('UsersController', () => {
  let controller: UsersController;
  let fakeUserService: Partial<UsersService>;

  beforeEach(async () => {
    fakeUserService = {
      findOne: (id: number) => Promise.resolve({ id, email: '', password: '' }),
      find: (email: string) =>
        Promise.resolve([{ id: 1, email, password: '' }]),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [UsersController],
      providers: [
        {
          provide: UsersService,
          useValue: fakeUserService,
        },
      ],
    }).compile();

    controller = module.get<UsersController>(UsersController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('find all users', async () => {
    const users = await controller.findAllUsers('fake@fake.com');
    expect(users.length).toEqual(1);
    expect(users[0].email).toBeDefined();
    expect(users[0].email).toEqual('fake@fake.com');
  });

  it('find a single user with given id', async () => {
    expect(await controller.findUser('3')).toBeDefined();
  });

  it('throws error if the user with the given id no exist', async () => {
    fakeUserService.findOne = () => Promise.resolve(null);
    await expect(controller.findUser('1')).rejects.toThrow(NotFoundException);
  });
});
