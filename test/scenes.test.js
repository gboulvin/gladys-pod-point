import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { createPodService } from '../src/devices/index.js';
import { SCENE_ACTIONS } from '../src/scenes.js';
import { normalizeConfig } from '../src/config.js';
import { fakeClientFactory, makePod } from './helpers.js';

function setup() {
  const gladys = createFakeGladys();
  const state = { pods: [makePod()] };
  const service = createPodService(gladys, { clientFactory: fakeClientFactory(state) });
  service.configure(normalizeConfig({ email: 'a', password: 'b' }));
  return { gladys, state, service, device: gladys.externalIds('pod', '101').device };
}

test('charge_now lifts the schedules and returns allowed: true', async () => {
  const { gladys, state, service, device } = setup();
  const out = await SCENE_ACTIONS.charge_now(gladys, { fields: { device }, service });
  assert.deepEqual(out, { allowed: true });
  assert.equal(state.pods[0].schedulesActive, false);
});

test('stop_charge_now reactivates the schedules and returns allowed: false', async () => {
  const { gladys, state, service, device } = setup();
  state.pods[0].schedulesActive = false;
  const out = await SCENE_ACTIONS.stop_charge_now(gladys, { fields: { device }, service });
  assert.deepEqual(out, { allowed: false });
  assert.equal(state.pods[0].schedulesActive, true);
});

test('an unknown device fails the action', async () => {
  const { gladys, service } = setup();
  await assert.rejects(
    SCENE_ACTIONS.charge_now(gladys, { fields: { device: 'ext:x:pod:9' }, service }),
    /Unknown pod/,
  );
});
