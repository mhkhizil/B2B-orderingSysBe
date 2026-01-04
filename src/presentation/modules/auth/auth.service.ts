import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { UserEntity } from '@/domain/entities';
import { RegisterUseCase, LoginUseCase } from '@/application/use-cases';
import { RegisterDto, RegisterSupplierDto, RegisterShopDto, LoginDto } from '@/application/dtos';

@Injectable()
export class AuthService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly registerUseCase: RegisterUseCase,
    private readonly loginUseCase: LoginUseCase,
  ) {}

  async register(dto: RegisterDto | RegisterSupplierDto | RegisterShopDto) {
    const user = await this.registerUseCase.execute(dto);
    return this.generateTokens(user);
  }

  async login(dto: LoginDto) {
    const user = await this.loginUseCase.execute(dto);
    return this.generateTokens(user);
  }

  async generateTokens(user: UserEntity) {
    const payload = {
      sub: user.id,
      email: user.email,
      role: user.role,
    };

    const accessToken = this.jwtService.sign(payload, {
      expiresIn: this.configService.get<string>('JWT_EXPIRES_IN') || '7d',
    });

    const refreshToken = this.jwtService.sign(payload, {
      expiresIn: '30d',
    });

    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        phone: user.phone,
        profileImage: user.profileImage,
        role: user.role,
        status: user.status,
        emailVerified: user.emailVerified,
        createdAt: user.createdAt,
      },
    };
  }

  async refreshTokens(refreshToken: string) {
    const payload = this.jwtService.verify(refreshToken);
    const accessToken = this.jwtService.sign(
      {
        sub: payload.sub,
        email: payload.email,
        role: payload.role,
      },
      {
        expiresIn: this.configService.get<string>('JWT_EXPIRES_IN') || '7d',
      },
    );

    return { accessToken };
  }
}
