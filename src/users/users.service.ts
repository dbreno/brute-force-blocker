import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { User } from './entities/user.entity';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
  private users: User[] = [
    {
      id: 1,
      email: 'user@example.com',
      name: 'John Doe',
      password: '$2b$10$OLZBImM2e.10zJM23GBqD.rNesFi5Z.epfHFTCFY7HJNwfvpFSyEe',
    },
  ];

  private nextId(): number {
    return this.users.length > 0
      ? Math.max(...this.users.map((user) => user.id)) + 1
      : 1;
  }

  async create(createUserDto: CreateUserDto): Promise<Omit<User, 'password'>> {
    const saltRounds = 10; // Fator de custo para o hash
    const hashedPassword = await bcrypt.hash(
      createUserDto.password,
      saltRounds,
    );

    const user: User = {
      id: this.nextId(),
      email: createUserDto.email,
      name: createUserDto.name,
      password: hashedPassword,
    };
    this.users.push(user);

    const { password, ...result } = user;
    return result;
  }

  findAll(): Omit<User, 'password'>[] {
    return this.users.map(({ password, ...user }) => user);
  }

  findOne(id: number): Omit<User, 'password'> {
    const user = this.users.find((user) => user.id === id);
    if (!user) throw new NotFoundException(`User with ID ${id} not found`);

    const { password, ...result } = user;
    return result;
  }

  async findByEmail(email: string): Promise<User | undefined> {
    return this.users.find((user) => user.email === email);
  }

  update(id: number, updateUserDto: UpdateUserDto): Omit<User, 'password'> {
    const user = this.users.find((user) => user.id === id);
    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }
    Object.assign(user, updateUserDto);

    const { password, ...result } = user;
    return result;
  }

  remove(id: number) {
    this.findOne(id) as User;
    this.users = this.users.filter((u) => u.id !== id);
    return { message: `User with ID ${id} successfully deleted.` };
  }
}
