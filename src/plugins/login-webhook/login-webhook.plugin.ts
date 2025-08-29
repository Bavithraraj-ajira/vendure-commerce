import { VendurePlugin, PluginCommonModule, EventBus, LoginEvent } from '@vendure/core';
import { OnApplicationBootstrap } from '@nestjs/common';

import fetch from 'node-fetch';

@VendurePlugin({
  imports: [PluginCommonModule],
})
export class LoginWebhookPlugin implements OnApplicationBootstrap {
  constructor(private eventBus: EventBus) {}

  async onApplicationBootstrap() {
    this.eventBus.ofType(LoginEvent).subscribe(async (event) => {
      const { user } = event;
      console.log(user);
      const payload = {
        tenant: "fashionfolks",
        data: {
          customerMobile: user.identifier,
          upsertId: user.identifier,
          email: user.identifier.includes('@') ? user.identifier : undefined,
        },
      };

      try {
        const response = await fetch("https://api.casaqa.ajira.tech/user-upsert", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });

        const result = await response.text();
        console.log("Login event sent successfully:", result);
      } catch (error) {
        console.error("Error sending login event:", error);
      }
    });
  }
}
