import { addNavMenuItem } from '@vendure/admin-ui/core';

export default [
  addNavMenuItem(
    {
      id: 'tenants',
      label: 'Tenants',
      routerLink: ['/extensions/tenants'],
      icon: 'organization',
      requiresPermission: 'SuperAdmin',
    },
    'settings',
    'sellers'
  ),
 
];
