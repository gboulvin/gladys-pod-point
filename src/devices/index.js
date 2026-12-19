// -----------------------------------------------------------------------------
// Pod Point service: the cached view of the pods of the account, shared by the
// devices, the scene actions and the widget.
//
// Gladys polls every device once a minute; each poll would hit the cloud, so
// the pods are fetched once for all the devices, at the interval the user
// chose (`poll_frequency`), and the polls in between answer from the cache.
// Transitions of the charge are detected here, from one fetch to the next,
// and fired as scene events.
// -----------------------------------------------------------------------------

import { DEVICE_POLL_FREQUENCIES, createLogger } from '@gladysassistant/integration-sdk';
import { createPodPointClient } from '../podpoint.js';
import { DEVICE_TYPE, buildDevice, podStates } from './pod.js';

const logger = createLogger({ name: 'pods' });

export const CHARGE_STARTED_TRIGGER = 'charge_started';
export const CHARGE_STOPPED_TRIGGER = 'charge_stopped';

// Every scene trigger key the code fires: each one must be declared in the
// manifest `scene_triggers` (see test/manifest.test.js).
export const SCENE_TRIGGER_KEYS = [CHARGE_STARTED_TRIGGER, CHARGE_STOPPED_TRIGGER];

// Gladys' poll ticks drift by a few ms: a fetch due within the next half-minute
// runs now, so a 120 s interval does not slip to 180 s.
const POLL_TOLERANCE_MS = DEVICE_POLL_FREQUENCIES.EVERY_MINUTES / 2;

export function createPodService(gladys, { clientFactory = createPodPointClient } = {}) {
  let config = { poll_frequency: 120 };
  let client = null;
  let pods = new Map();
  let lastFetch = null;
  // Last known charging state per pod; absent until a first observation, so
  // that starting the integration fires no event.
  const charging = new Map();

  async function fetchPods() {
    if (!client) {
      throw new Error('Not configured');
    }
    const list = await client.listPods();
    pods = new Map(list.map((pod) => [pod.id, pod]));
    lastFetch = Date.now();
    for (const pod of list) {
      const before = charging.get(pod.id);
      charging.set(pod.id, pod.charging);
      if (before === undefined || before === pod.charging) {
        continue;
      }
      const data = { device: gladys.externalIds(DEVICE_TYPE, pod.id).device, pod: pod.name };
      try {
        await gladys.publishSceneEvent(
          pod.charging ? CHARGE_STARTED_TRIGGER : CHARGE_STOPPED_TRIGGER,
          data,
        );
      } catch (err) {
        logger.error('Scene event publication failed', err);
      }
    }
  }

  const service = {
    /** Apply a (new) configuration: forgets the session and the cache. */
    configure(newConfig) {
      config = newConfig;
      client = clientFactory({ email: config.email, password: config.password });
      pods = new Map();
      lastFetch = null;
      charging.clear();
    },
    /** Check the credentials: resolves the number of pods found. */
    async testConnection() {
      await client.login();
      return (await client.listPods()).length;
    },
    /** The pods, from the cache unless it is older than the poll interval. */
    async getPods({ force = false } = {}) {
      const due =
        lastFetch === null ||
        Date.now() - lastFetch >= config.poll_frequency * 1000 - POLL_TOLERANCE_MS;
      if (force || due) {
        await fetchPods();
      }
      return [...pods.values()];
    },
    async discover() {
      return (await service.getPods({ force: true })).map((pod) => buildDevice(gladys, pod));
    },
    /** Poll one device: refresh the cache if due, publish the pod states. */
    async poll(device) {
      await service.getPods();
      const pod = service.findPod(device.external_id);
      if (pod) {
        await gladys.publishChangedStates(podStates(gladys, pod), { heartbeat: 30 * 60 * 1000 });
      }
    },
    findPod(externalId) {
      return [...pods.values()].find(
        (p) => gladys.externalIds(DEVICE_TYPE, p.id).device === externalId,
      );
    },
    /** Allow (schedules lifted) or restrict (schedules active) the charge of a device. */
    async setChargeAllowed(externalId, allowed) {
      await service.getPods();
      const pod = service.findPod(externalId);
      if (!pod) {
        throw new Error(`Unknown pod ${externalId}`);
      }
      await client.setSchedulesActive(pod.id, !allowed);
      // Reflect the real state right away.
      await fetchPods();
      const fresh = service.findPod(externalId) ?? pod;
      await gladys.publishChangedStates(podStates(gladys, fresh));
      return fresh;
    },
  };
  return service;
}
