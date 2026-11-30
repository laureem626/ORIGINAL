import {
  Body,
  Controller,
  Delete,
  Get,
  UseGuards,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  ParseUUIDPipe,
  Patch,
  Post,
  Req,
} from '@nestjs/common';
import type { Request } from 'express';
import { UsersService } from '../service/users.service';
import { CreateUserDto } from '../dto/create-user.dto';
import { UpdateUserDto } from '../dto/update-user.dto';
import { TenancyGuard } from '../../tenancy/tenancy.guard';
import { JwtAuthGuard } from '../../auth/guard/jwt-auth.guards';
import { ApiBearerAuth,ApiOperation } from '@nestjs/swagger';
import { AuthenticatedUser } from '../../common/interfaces/user.interface';

@ApiBearerAuth('access-token')
@UseGuards(JwtAuthGuard,TenancyGuard)
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) { }

  @Post()
@ApiOperation({ summary: 'Create a new user' })
async create(
  @Body() dto: CreateUserDto,
  @Req() request: any,
) {
  return this.usersService.create(
    dto,
    request.user,
  );
}

@Get()
@UseGuards(JwtAuthGuard)
@ApiBearerAuth('access-token')
@ApiOperation({ summary: 'Get all users' })
async findAll(@Req() request: any) {
  return this.usersService.findAll(request.user);
}


@Get(':uuid')
@ApiBearerAuth('access-token')
async findByUuid(
  @Param('uuid') uuid: string,
  @Req() request: any,
) {
  return this.usersService.findByUuid(
    request.tenant.userRepository,
  );
}

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateUserDto: UpdateUserDto,
  ) {
    return this.usersService.update(id, updateUserDto);
  }

}