// -----------------------------------------------------------------------------
// Scene actions: operations a scene author places in a scene. Each one is
// declared in the manifest `scene_actions` (same `key`) and registered by
// index.js with `gladys.onSceneAction`. The fields arrive resolved; a throw
// fails this action only.
//
// The scene TRIGGERS (charge_started, charge_stopped) are fired by the pod
// service when it sees the charge change (src/devices/index.js). An action
// never fires one itself, or a scene could loop through the integration.
// -----------------------------------------------------------------------------

import { createLogger } from '@gladysassistant/integration-sdk';

const logger = createLogger({ name: 'scenes' });

export const SCENE_ACTIONS = {
  // Lift the charge schedules: the vehicle can charge right now.
  async charge_now(_gladys, { fields, service }) {
    logger.info(`Scene action charge_now <- ${fields.device}`);
    await service.setChargeAllowed(fields.device, true);
    return { allowed: true };
  },
  // Activate the charge schedules again: the charge follows its time windows.
  async stop_charge_now(_gladys, { fields, service }) {
    logger.info(`Scene action stop_charge_now <- ${fields.device}`);
    await service.setChargeAllowed(fields.device, false);
    return { allowed: false };
  },
};
