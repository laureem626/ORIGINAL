import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  ParseIntPipe,
  UseGuards,
  Req,
} from "@nestjs/common";

import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiExcludeController,
} from "@nestjs/swagger";

import { Request } from "express";
import { DataSource } from "typeorm";

import { CreateItemCategoryDto } from "../dto/item-category/create-item-category.dto";
import { UpdateItemCategoryDto } from "../dto/item-category/update-item-category.dto";

import { JwtAuthGuard } from "../../auth/guard/jwt-auth.guards";
import { TenancyGuard } from "../../tenancy/tenancy.guard";
import { ItemCategoryService } from "../service/item-category.service";

// Extend Express Request to include tenant DataSource
interface TenantRequest extends Request {
  tenantDataSource: DataSource;
}
@ApiBearerAuth("access-token")
@ApiTags("Item Categories")
@UseGuards(JwtAuthGuard, TenancyGuard)
@Controller("item-categories")
export class ItemCategoryController {
  constructor(private readonly itemCategoryService: ItemCategoryService) {}

  // CREATE CATEGORY
   @Post()
  create(
    @Body() createItemCategoryDto: CreateItemCategoryDto,
    @Req() request: any,
  ) {
    return this.itemCategoryService.create(
      createItemCategoryDto,
      request.tenant.dataSource,
    );
  }
  // FIND ALL CATEGORIES
@Get()
@UseGuards(JwtAuthGuard, TenancyGuard)
findAll(@Req() request: any) {
  return this.itemCategoryService.findAll(
    request.tenant.dataSource,
  );
}

  // FIND CATEGORY BY ID
  @Get(":id")
  @ApiOperation({ summary: "Get item category by ID" })
  @ApiResponse({
    status: 200,
    description: "Category retrieved successfully",
  })
  @ApiResponse({
    status: 404,
    description: "Category not found",
  })
  findOne(@Param("id", ParseIntPipe) id: number, @Req() req: TenantRequest) {
    return this.itemCategoryService.findOne(id, req.tenantDataSource);
  }

  // UPDATE CATEGORY
  @Patch(":id")
  @ApiOperation({ summary: "Update item category by ID" })
  @ApiResponse({
    status: 200,
    description: "Category updated successfully",
  })
  @ApiResponse({
    status: 404,
    description: "Category not found",
  })
  update(
    @Param("id", ParseIntPipe) id: number,
    @Body() updateItemCategoryDto: UpdateItemCategoryDto,
    @Req() req: TenantRequest
  ) {
    return this.itemCategoryService.update(
      id,
      updateItemCategoryDto,
      req.tenantDataSource
    );
  }
}
