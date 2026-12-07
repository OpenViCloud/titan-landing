// The sections of the API reference, in page order (titan-ops features/public-site/design.md#api-reference).
import { gettingStarted } from './intro.js';
import { consoleAccess, keyAdditions, virtualMachines, vmSnapshots } from './vm.js';

export { excluded, pending } from './coverage.js';

export const sections = [gettingStarted, virtualMachines, vmSnapshots, keyAdditions, consoleAccess];

export const operations = sections.flatMap((section) => section.ops);
