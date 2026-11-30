import {
  Body,
  Controller,
  Post,
} from '@nestjs/common';

import { LoginDto } from './dto/login.dto';

import {
  ApiTags,
  ApiOperation,
} from '@nestjs/swagger';
import { AuthService } from './service/auth.service';

@ApiTags('Authentication')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  @ApiOperation({ summary: 'Login and receive an access token' })
  login(@Body() dto: LoginDto) {
    return this.authService.login(dto);
  }
}