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
import { ApiBearerAuth } from '@nestjs/swagger';
import { AuthenticatedUser } from '../../common/interfaces/user.interface';

@ApiBearerAuth('access-token')
@UseGuards(JwtAuthGuard)
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) { }

  @Post()
  create(
    @Body() createUserDto: CreateUserDto,
    @Req() request: any,
  ) {
    return this.usersService.create(
      createUserDto,
      request.tenant,
    );
  }

  @Get()
  findAll(@Req() request: any) {
    return this.usersService.findAll(request.tenant);
  }


  @Get('uuid/:uuid')
  findByUuid(@Param('uuid', ParseUUIDPipe) uuid: string) {
    return this.usersService.findByUuid(uuid);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateUserDto: UpdateUserDto,
  ) {
    return this.usersService.update(id, updateUserDto);
  }

}