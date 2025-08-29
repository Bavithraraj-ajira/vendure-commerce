import { PluginCommonModule, VendurePlugin, EventBus, OrderPlacedEvent } from '@vendure/core';
import { OnApplicationBootstrap } from '@nestjs/common';
import fetch from 'node-fetch';

@VendurePlugin({
  imports: [PluginCommonModule],
})
export class orderSyncWebhookPlugin implements OnApplicationBootstrap {
  constructor(private eventBus: EventBus) {}

  async onApplicationBootstrap() {
    this.eventBus.ofType(OrderPlacedEvent).subscribe(async (event) => {
      const order = event.order;
      console.log(order);
      const payload = [{
        invoiceType: "IN",
        billType: "Retail",
        channel: "ECOM",
        billDate: order.orderPlacedAt,
        billGuId: order.code,
        billId: order.id.toString(),
        orderId: order.code,
        orderStatus: order.state,
        orderStatusCreationDateTime: order.updatedAt,
        billAmount: order.totalWithTax / 100,
        billNetAmount: order.subTotalWithTax / 100,
        billTaxAmount: (order.totalWithTax - order.subTotal) / 100,
        customerMobile: order.customer?.phoneNumber ?? "",
        customerName: `${order.customer?.firstName ?? ""} ${order.customer?.lastName ?? ""}`,
        customerEmail: order.customer?.emailAddress ?? "",
        storeName: order.channels[0]?.code ?? "VendureStore",

        orderItems: order.lines.map(line => ({
          total: line.proratedLinePriceWithTax / 100,
          netAmount: line.proratedLinePrice / 100,
          quantity: line.quantity,
          price: line.unitPriceWithTax / 100,
          skuCode: line.productVariant.sku,
          mrp: line.productVariant.listPrice / 100,
          orderInfo: {
            status: order.state,
            createdAt: order.createdAt,
          },
        })),

        paymentSplits: order.payments.map(p => ({
          mode: p.method,
          value: p.amount / 100,
          name: p.metadata?.label ?? p.method,
          excludeLoyaltyEarn: false,
        })),
      }];

      await fetch("https://api.casaqa.ajira.tech/bills/businessUnit/395/batch", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-tenant-id": "315",
          "x-tenant-token": "ZvB9PM2UE2twppklexig84NmPxv4KAAd",
        },
        body: JSON.stringify(payload),
      });
    });
  }
}
