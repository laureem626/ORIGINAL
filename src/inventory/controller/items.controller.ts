import {
  Controller,
  Post,
  Get,
  Body,
  UseGuards,
  Req,
  Param,
  ParseIntPipe,
} from '@nestjs/common';



import {
  ApiTags,
  ApiBearerAuth,
  ApiExcludeController,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../../auth/guard/jwt-auth.guards';
import { TenancyGuard } from '../../tenancy/tenancy.guard';
import { ItemsService } from '../service/items.service';
import { TenantContext } from '../../tenancy/tenant.context';
import { CreateItemDto } from '../dto/create-item.dto';

@ApiExcludeController()
@ApiTags('Items')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, TenancyGuard)
@Controller('items')
export class ItemsController {
  constructor(private readonly itemsService: ItemsService) {}

  @Post()
  create(
    @Body() dto: CreateItemDto,
    @Req() request: any,
  ) {
    return this.itemsService.create(
      request.tenant as TenantContext,
      dto,
    );
  }

  @Get()
  findAll(@Req() request: any) {
    return this.itemsService.findAll(
      request.tenant as TenantContext,
    );
  }

  @Get(':id')
  findOne(
    @Param('id', ParseIntPipe) id: number,
    @Req() request: any,
  ) {
    return this.itemsService.findOne(
      request.tenant as TenantContext,
      id,
    );
  }
}