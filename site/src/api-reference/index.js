// The sections of the API reference, in page order (titan-ops features/public-site/design.md#api-reference).
import { apiTokens, billing, catalog, legal, sshKeys, tenantAccount } from './account.js';
import { firewallRules, loadBalancers, networks, volumeSnapshots, volumes } from './infra.js';
import { gettingStarted } from './intro.js';
import { consoleAccess, keyAdditions, virtualMachines, vmSnapshots } from './vm.js';

export { excluded } from './coverage.js';

export const sections = [
  gettingStarted,
  virtualMachines, vmSnapshots, keyAdditions, consoleAccess,
  networks, firewallRules, volumes, volumeSnapshots, loadBalancers,
  sshKeys, catalog, billing, tenantAccount, apiTokens, legal,
];

export const operations = sections.flatMap((section) => section.ops);
