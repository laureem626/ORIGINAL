import {
  Controller,
  Post,
  Get,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  ParseIntPipe,
  UseGuards
} from '@nestjs/common';

import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiExcludeController,
} from '@nestjs/swagger';
import { ItemsService } from '../service/item.service';
import { CreateItemDto } from '../dto/items/create-item.dto';
import { PaginationDto } from '../../common/pagination/pagination.dto';
import { UpdateItemDto } from '../dto/items/update-item.dto';
import { TenancyGuard } from '../../tenancy/tenancy.guard';
import { JwtAuthGuard } from '../../auth/guard/jwt-auth.guards';

@ApiBearerAuth('access-token')
@UseGuards(JwtAuthGuard,TenancyGuard)
@ApiTags('Inventory Items')
@ApiBearerAuth()
@Controller('inventory/items')
export class ItemsController {
  constructor(
    private readonly itemsService: ItemsService,
  ) {}

  @Post()
  @ApiResponse({
    status: 201,
    description: 'Item created successfully',
  })
  create(@Body() createItemDto: CreateItemDto) {
    return this.itemsService.create(createItemDto);
  }

  @Get()
  findAll(@Query() paginationDto: PaginationDto) {
    return this.itemsService.findAll(paginationDto);
  }

  @Get(':uuid')
  findOne(
    @Param('uuid', ParseIntPipe) uuid: string,
  ) {
    return this.itemsService.findOne(uuid);
  }

  @Patch(':uuid')
update(
  @Param('uuid') uuid: string,
  @Body() updateItemDto: UpdateItemDto,
) {
  return this.itemsService.update(uuid, updateItemDto);
}

 
}