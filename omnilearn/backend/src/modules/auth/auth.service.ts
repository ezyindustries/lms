import {
  Injectable,
  UnauthorizedException,
  ConflictException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { randomBytes } from 'crypto';
import { UsersService } from '../users/users.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { AuthResponseDto } from './dto/auth-response.dto';
import { RefreshToken } from './entities/refresh-token.entity';
import { User } from '../users/entities/user.entity';
import { JwtPayload } from './strategies/jwt.strategy';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
    @InjectRepository(RefreshToken)
    private refreshTokenRepository: Repository<RefreshToken>,
  ) {}

  async register(registerDto: RegisterDto): Promise<AuthResponseDto> {
    const existingUser = await this.usersService.findByEmail(registerDto.email);
    if (existingUser) {
      throw new ConflictException('User with this email already exists');
    }

    const hashedPassword = await bcrypt.hash(registerDto.password, 10);
    const user = await this.usersService.create({
      ...registerDto,
      password: hashedPassword,
    });

    return this.generateTokens(user);
  }

  async login(loginDto: LoginDto): Promise<AuthResponseDto> {
    const user = await this.usersService.findByEmail(loginDto.email);
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isPasswordValid = await bcrypt.compare(
      loginDto.password,
      user.password,
    );
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    await this.usersService.updateLastLogin(user.id);
    return this.generateTokens(user);
  }

  async refresh(refreshToken: string): Promise<AuthResponseDto> {
    const token = await this.refreshTokenRepository.findOne({
      where: { token: refreshToken },
      relations: ['user'],
    });

    if (!token) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    if (token.expiresAt < new Date()) {
      await this.refreshTokenRepository.remove(token);
      throw new UnauthorizedException('Refresh token expired');
    }

    const user = token.user;
    await this.refreshTokenRepository.remove(token);

    return this.generateTokens(user);
  }

  async logout(refreshToken: string): Promise<void> {
    const token = await this.refreshTokenRepository.findOne({
      where: { token: refreshToken },
    });

    if (token) {
      await this.refreshTokenRepository.remove(token);
    }
  }

  async logoutAll(userId: string): Promise<void> {
    await this.refreshTokenRepository.delete({ userId });
  }

  private async generateTokens(user: User): Promise<AuthResponseDto> {
    const payload: JwtPayload = {
      sub: user.id,
      email: user.email,
      role: user.role,
    };

    const accessToken = this.jwtService.sign(payload);
    const refreshToken = await this.createRefreshToken(user);

    return {
      accessToken,
      refreshToken: refreshToken.token,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        avatar: user.avatar,
      },
    };
  }

  private async createRefreshToken(user: User): Promise<RefreshToken> {
    const token = randomBytes(64).toString('hex');
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 30); // 30 days

    const refreshToken = this.refreshTokenRepository.create({
      token,
      userId: user.id,
      expiresAt,
    });

    return this.refreshTokenRepository.save(refreshToken);
  }

  async validateUser(email: string, password: string): Promise<User | null> {
    const user = await this.usersService.findByEmail(email);
    if (user && (await bcrypt.compare(password, user.password))) {
      return user;
    }
    return null;
  }

  async findOrCreateAuth0User(auth0User: {
    auth0Id: string;
    email: string;
    name: string;
    picture?: string;
  }): Promise<User> {
    // First try to find user by Auth0 ID
    let user = await this.usersService.findByAuth0Id(auth0User.auth0Id);
    
    if (!user) {
      // Try to find by email (in case user already exists but hasn't linked Auth0)
      user = await this.usersService.findByEmail(auth0User.email);
      
      if (user) {
        // Link existing user to Auth0
        await this.usersService.update(user.id, {
          auth0Id: auth0User.auth0Id,
          avatar: auth0User.picture || user.avatar,
        });
      } else {
        // Create new user from Auth0 data
        const nameParts = auth0User.name.split(' ');
        user = await this.usersService.create({
          email: auth0User.email,
          firstName: nameParts[0] || auth0User.name,
          lastName: nameParts.slice(1).join(' ') || '',
          password: randomBytes(32).toString('hex'), // Random password since Auth0 handles authentication
          auth0Id: auth0User.auth0Id,
          avatar: auth0User.picture,
          role: 'student', // Default role
        });
      }
    }

    await this.usersService.updateLastLogin(user.id);
    return user;
  }

  async loginAuth0(user: User): Promise<AuthResponseDto> {
    return this.generateTokens(user);
  }
}