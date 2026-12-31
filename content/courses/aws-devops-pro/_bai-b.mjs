import { ssmTongQuan } from './s04-1-ssm-tong-quan.mjs';
import { sessionManager } from './s04-2-session-manager.mjs';
import { runCommandAutomation } from './s04-3-run-command-automation.mjs';
import { patchManager } from './s04-4-patch-manager.mjs';
import { parameterAppconfig } from './s04-5-parameter-appconfig.mjs';
import { stateInventory } from './s04-6-state-inventory.mjs';

export const baiB = {
  'adp-4-1-ssm-tong-quan': ssmTongQuan,
  'adp-4-2-session-manager': sessionManager,
  'adp-4-3-run-command-automation': runCommandAutomation,
  'adp-4-4-patch-manager': patchManager,
  'adp-4-5-parameter-appconfig': parameterAppconfig,
  'adp-4-6-state-inventory': stateInventory,
};
