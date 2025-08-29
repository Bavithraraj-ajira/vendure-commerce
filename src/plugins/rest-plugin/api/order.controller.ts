import { Controller, Post, Body } from "@nestjs/common";
import {
    Ctx,
    RequestContext,
    OrderService,
    CustomerService,
    isGraphQlErrorResult,
    EmailAddressConflictError,
    InsufficientStockError,
} from "@vendure/core";

@Controller("shop/orders")
export class ShopOrderController {
    constructor(
        private orderService: OrderService,
        private customerService: CustomerService
    ) {}

    @Post()
    async createOrder(
        @Ctx() ctx: RequestContext,
        @Body()
        body: {
            customer: {
                firstName: string;
                lastName: string;
                emailAddress: string;
            };
            items: { productVariantId: string; quantity: number }[];
        }
    ) {
        
        const { items } = await this.customerService.findAll(ctx, {
            filter: { emailAddress: { eq: body.customer.emailAddress } },
        });
        let customer = items[0];

        if (!customer) {
            const result = await this.customerService.create(ctx, body.customer);

            if (isGraphQlErrorResult(result)) {
                if (result instanceof EmailAddressConflictError) {
                    throw new Error(
                        `Customer already exists with email: ${body.customer.emailAddress}`
                    );
                }
                throw new Error(`Failed to create customer: ${result.message}`);
            }

            customer = result; 
        }

        let order = await this.orderService.create(ctx, customer.user?.id);

        for (const item of body.items) {
            const result = await this.orderService.addItemToOrder(
                ctx,
                order.id,
                item.productVariantId,
                item.quantity
            );

            if (isGraphQlErrorResult(result)) {
                if (result instanceof InsufficientStockError) {
                    throw new Error(
                        `Not enough stock for productVariantId ${item.productVariantId}`
                    );
                }
                throw new Error(`Failed to add item: ${result.message}`);
            }

            order = result;
        }

        return order;
    }
}
