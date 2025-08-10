import { Injectable, ConflictException, NotFoundException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateUserDto } from './dto/create-user.dto';
import { UserResponseDto } from './dto/user-response.dto';
import { User } from './entities/user.entity';

@Injectable()
export class UsersService {
  private readonly logger = new Logger(UsersService.name);

  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
  ) {}

  async create(createUserDto: CreateUserDto): Promise<UserResponseDto> {
    // Verificar si el email ya existe
    const existingUser = await this.usersRepository.findOne({
      where: { email: createUserDto.email }
    });
    
    if (existingUser) {
      this.logger.error(`Intento de crear usuario con email duplicado: ${createUserDto.email}`);
      throw new ConflictException('El email ya está registrado');
    }

    // Crear nuevo usuario
    const newUser = this.usersRepository.create({
      firstName: createUserDto.firstName,
      lastName: createUserDto.lastName,
      email: createUserDto.email,
      password: createUserDto.password, // En producción deberías hashear la contraseña
      phoneNumber: createUserDto.phoneNumber,
      language: createUserDto.language,
      theme: createUserDto.theme,
    });

    const savedUser = await this.usersRepository.save(newUser);

    // Convertir a DTO de respuesta (sin contraseña)
    const userResponse: UserResponseDto = {
      id: savedUser.id,
      firstName: savedUser.firstName,
      lastName: savedUser.lastName,
      email: savedUser.email,
      phoneNumber: savedUser.phoneNumber,
      createdAt: savedUser.createdAt.toISOString(),
      updatedAt: savedUser.updatedAt.toISOString(),
    };

    this.logger.log(`Usuario creado exitosamente: ${userResponse.email}`);
    return userResponse;
  }

  async findAll(): Promise<UserResponseDto[]> {
    const users = await this.usersRepository.find({
      select: ['id', 'firstName', 'lastName', 'email', 'phoneNumber', 'createdAt', 'updatedAt']
    });

    const userResponses: UserResponseDto[] = users.map(user => ({
      id: user.id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      phoneNumber: user.phoneNumber,
      createdAt: user.createdAt.toISOString(),
      updatedAt: user.updatedAt.toISOString(),
    }));

    this.logger.log(`Obteniendo todos los usuarios (${userResponses.length} usuarios)`);
    return userResponses;
  }

  async findOne(id: number): Promise<UserResponseDto> {
    const user = await this.usersRepository.findOne({
      where: { id },
      select: ['id', 'firstName', 'lastName', 'email', 'phoneNumber', 'createdAt', 'updatedAt']
    });

    if (!user) {
      this.logger.error(`Usuario no encontrado con ID: ${id}`);
      throw new NotFoundException(`Usuario con ID ${id} no encontrado`);
    }

    const userResponse: UserResponseDto = {
      id: user.id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      phoneNumber: user.phoneNumber,
      createdAt: user.createdAt.toISOString(),
      updatedAt: user.updatedAt.toISOString(),
    };

    this.logger.log(`Usuario encontrado: ${userResponse.email}`);
    return userResponse;
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.usersRepository.findOne({
      where: { email }
    });
  }
} 