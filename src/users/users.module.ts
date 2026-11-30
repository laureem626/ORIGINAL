import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersService } from './service/users.service';
import { User } from './entities/users.entity';
import { UsersController } from './controller/users.controller';
import { TenancyModule } from '../tenancy/tenancy.module';


@Module({
  imports: [TypeOrmModule.forFeature([User]), TenancyModule],
  controllers: [UsersController],
  providers: [UsersService],
  exports: [UsersService],
})
export class UsersModule {}