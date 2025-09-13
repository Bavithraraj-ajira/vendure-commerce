import { PluginCommonModule, VendurePlugin, Type } from '@vendure/core';
import { TenantResolver } from './tenant.resolver';
import { TenantService } from './tenant.service';
import { Tenant } from './tenant.entity';
import { tenantAdminSchema } from './tenant.graphql';


@VendurePlugin({
  imports: [PluginCommonModule],
  providers: [TenantService],
  entities: [Tenant],
  adminApiExtensions: {
    schema: tenantAdminSchema,
    resolvers: [TenantResolver],
  },
})
export class TenantPlugin {}