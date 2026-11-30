import {
  Controller,
  Post,
  Get,
  Body,
  UseGuards,
  Req,
} from '@nestjs/common';



import {
  ApiTags,
  ApiBearerAuth,
  ApiExcludeController,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../../auth/guard/jwt-auth.guards';
import { TenancyGuard } from '../../tenancy/tenancy.guard';
import { CategoriesService } from '../service/categories.service';
import { CreateCategoryDto } from '../dto/create-category.dto';
import { TenantContext } from '../../tenancy/tenant.context';
@ApiExcludeController()
@ApiTags('Categories')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, TenancyGuard)
@Controller('categories')
export class CategoriesController {
  constructor(
    private readonly categoriesService: CategoriesService,
  ) {}

  @Post()
  create(
    @Body() dto: CreateCategoryDto,
    @Req() request: any,
  ) {
    return this.categoriesService.create(
      request.tenant as TenantContext,
      dto,
    );
  }

  @Get()
  findAll(@Req() request: any) {
    return this.categoriesService.findAll(
      request.tenant as TenantContext,
    );
  }
}