import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import {
  CHARGE_STARTED_TRIGGER,
  CHARGE_STOPPED_TRIGGER,
  createPodService,
} from '../src/devices/index.js';
import { buildDevice } from '../src/devices/pod.js';
import { normalizeConfig } from '../src/config.js';
import { fakeClientFactory, makePod } from './helpers.js';

function setup(pods = [makePod()], config = {}) {
  const gladys = createFakeGladys();
  const state = { pods };
  const service = createPodService(gladys, { clientFactory: fakeClientFactory(state) });
  service.configure(normalizeConfig({ email: 'a', password: 'b', ...config }));
  return { gladys, state, service };
}

test('a pod is a device with complete features, keyed by the cloud id', () => {
  const gladys = createFakeGladys();
  const device = buildDevice(gladys, makePod({ id: '555', name: 'Garage' }));
  assert.equal(device.external_id, gladys.externalIds('pod', '555').device);
  assert.ok(device.features.length >= 3);
  for (const feature of device.features) {
    for (const key of ['name', 'min', 'max', 'read_only', 'has_feedback']) {
      assert.notEqual(feature[key], undefined, `${feature.external_id} lacks ${key}`);
    }
  }
});

test('discover publishes one device per pod', async () => {
  const { service } = setup([makePod(), makePod({ id: '102', name: 'Second' })]);
  const devices = await service.discover();
  assert.equal(devices.length, 2);
});

test('discovery payloads are accepted by the fake Gladys', async () => {
  const { gladys, service } = setup();
  await gladys.publishDiscoveredDevices(await service.discover());
});

test('poll publishes the states of the pod', async () => {
  const { gladys, service } = setup([
    makePod({ plugged: true, charging: true, schedulesActive: false }),
  ]);
  const [device] = await service.discover();
  await service.poll(device);
  const published = Object.fromEntries(
    gladys.fake.states.map((s) => [s.device_feature_external_id.split(':').at(-1), s.state]),
  );
  assert.deepEqual(published, { 'allow-charging': 1, plugged: 1, charging: 1 });
});

test('polls inside the interval answer from the cache', async () => {
  const { state, service } = setup();
  const [device] = await service.discover();
  await service.poll(device);
  await service.poll(device);
  assert.equal(state.calls.filter(([name]) => name === 'listPods').length, 1);
});

test('charge started and stopped fire one scene event each, none at first sight', async () => {
  const { gladys, state, service } = setup([makePod({ charging: true })], { poll_frequency: 60 });
  await service.getPods({ force: true });
  assert.equal(gladys.fake.sceneEvents.length, 0, 'first observation fires nothing');

  state.pods = [makePod({ charging: false })];
  await service.getPods({ force: true });
  state.pods = [makePod({ charging: true })];
  await service.getPods({ force: true });
  await service.getPods({ force: true });

  assert.deepEqual(
    gladys.fake.sceneEvents.map((e) => e.key),
    [CHARGE_STOPPED_TRIGGER, CHARGE_STARTED_TRIGGER],
  );
  assert.equal(gladys.fake.sceneEvents[1].data.pod, 'Home pod');
  assert.equal(gladys.fake.sceneEvents[1].data.device, gladys.externalIds('pod', '101').device);
});

test('setChargeAllowed lifts or restores the schedules and publishes the state', async () => {
  const { gladys, state, service } = setup();
  const [device] = await service.discover();
  await service.setChargeAllowed(device.external_id, true);
  assert.deepEqual(
    state.calls.find(([name]) => name === 'setSchedulesActive'),
    ['setSchedulesActive', '101', false],
  );
  assert.equal(
    gladys.fake.states.find((s) => s.device_feature_external_id.endsWith('allow-charging')).state,
    1,
  );
  await service.setChargeAllowed(device.external_id, false);
  assert.equal(state.pods[0].schedulesActive, true);
});

test('an unknown pod is refused', async () => {
  const { service } = setup();
  await assert.rejects(
    service.setChargeAllowed('ext:test-integration:pod:nope', true),
    /Unknown pod/,
  );
});

test('testConnection resolves the number of pods', async () => {
  const { service } = setup([makePod(), makePod({ id: '2' })]);
  assert.equal(await service.testConnection(), 2);
});
