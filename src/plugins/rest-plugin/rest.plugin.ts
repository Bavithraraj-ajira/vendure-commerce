import { PluginCommonModule, VendurePlugin } from '@vendure/core';
import { ProductsController } from './api/products.controller';
import { ShopOrderController } from './api/order.controller';


@VendurePlugin({
  imports: [PluginCommonModule],
  controllers: [ProductsController, ShopOrderController],
})
export class RestPlugin {}