import { Controller, Get } from '@nestjs/common';
import { Allow, Ctx, Permission, ProductService, RequestContext } from '@vendure/core';

@Controller('products')
export class ProductsController {
    constructor(private productService: ProductService) {
    }

    @Get()
    @Allow(Permission.ReadProduct)
    findAll(@Ctx() ctx: RequestContext) {
        return this.productService.findAll(ctx);
    }
}