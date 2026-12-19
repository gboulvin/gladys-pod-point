import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateWidgetContent } from '@gladysassistant/integration-sdk';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { createPodService } from '../src/devices/index.js';
import { PODS_STATUS_WIDGET, WIDGETS, refreshWidgets } from '../src/widgets.js';
import { normalizeConfig } from '../src/config.js';
import { fakeClientFactory, makePod } from './helpers.js';

const widget = WIDGETS[PODS_STATUS_WIDGET];

function setup(pods) {
  const gladys = createFakeGladys();
  const state = { pods };
  const service = createPodService(gladys, { clientFactory: fakeClientFactory(state) });
  service.configure(normalizeConfig({ email: 'a', password: 'b' }));
  return { gladys, state, service };
}

test('the content is valid for one pod, several pods and none', async () => {
  for (const pods of [
    [makePod({ charging: true, plugged: true })],
    [makePod(), makePod({ id: '2' })],
    [],
  ]) {
    const { gladys, service } = setup(pods);
    const content = await widget.get(gladys, { settings: {}, service });
    assert.deepEqual(validateWidgetContent(content), []);
  }
});

test('every button action is handled and answers a short toast', async () => {
  const { gladys, state, service } = setup([makePod()]);
  const content = await widget.get(gladys, { settings: {}, service });
  const buttons = content.components.filter((c) => c.type === 'button');
  assert.equal(buttons.length, 2);
  assert.match(buttons[0].action.key, /^charge_now_101$/);
  for (const { action } of buttons) {
    const message = await widget.action(gladys, {
      actionKey: action.key,
      params: action.params,
      settings: {},
      service,
    });
    assert.ok(message.en && message.en.length <= 200);
    assert.ok(message.fr && message.de && message.es);
  }
  assert.equal(state.pods[0].schedulesActive, true, 'the last action restored the schedule');
});

test('an unknown widget action fails', async () => {
  const { gladys, service } = setup([makePod()]);
  await assert.rejects(
    widget.action(gladys, { actionKey: 'nope', params: {}, settings: {}, service }),
    /Unknown widget action/,
  );
});

test('refreshWidgets nudges every widget', () => {
  const gladys = createFakeGladys();
  refreshWidgets(gladys);
  assert.deepEqual(gladys.fake.widgetRefreshes, Object.keys(WIDGETS));
});
