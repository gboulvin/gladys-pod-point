import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createPodPointClient, normalizePod, API_BASE_URL } from '../src/podpoint.js';

const json = (body, status = 200) => ({ ok: status < 400, status, json: async () => body });

test('normalizePod reads the status and the schedules', () => {
  const pod = normalizePod({
    id: 7,
    name: 'Drive',
    statuses: [{ key_name: 'charging' }],
    charge_schedules: [{ status: { is_active: true } }],
  });
  assert.deepEqual(
    {
      id: pod.id,
      plugged: pod.plugged,
      charging: pod.charging,
      schedulesActive: pod.schedulesActive,
    },
    { id: '7', plugged: true, charging: true, schedulesActive: true },
  );
  const idle = normalizePod({ id: 8, statuses: [{ key_name: 'available' }] });
  assert.equal(idle.plugged, false);
  assert.equal(idle.schedulesActive, false);
});

test('the client logs in once, then lists the pods with the bearer token', async () => {
  const requests = [];
  const fetchImpl = async (url, init) => {
    requests.push({ url, init });
    if (url.endsWith('/auth')) return json({ access_token: 'tok', user_id: 42 });
    return json({ pods: [{ id: 1, statuses: [{ key_name: 'available' }] }] });
  };
  const client = createPodPointClient({ email: 'a@b.c', password: 'pw', fetchImpl });
  const pods = await client.listPods();
  await client.listPods();
  assert.equal(pods.length, 1);
  assert.equal(requests.filter((r) => r.url.endsWith('/auth')).length, 1);
  assert.ok(requests[1].url.startsWith(`${API_BASE_URL}/users/42/pods`));
  assert.equal(requests[1].init.headers.Authorization, 'Bearer tok');
});

test('an expired session is renewed once on a 401', async () => {
  let logins = 0;
  let first = true;
  const fetchImpl = async (url) => {
    if (url.endsWith('/auth')) {
      logins += 1;
      return json({ access_token: `t${logins}`, user_id: 1 });
    }
    if (first) {
      first = false;
      return json({}, 401);
    }
    return json({ pods: [] });
  };
  const client = createPodPointClient({ email: 'a', password: 'b', fetchImpl });
  assert.deepEqual(await client.listPods(), []);
  assert.equal(logins, 2);
});

test('a refused login fails with a clear error, and never leaks the password', async () => {
  const client = createPodPointClient({
    email: 'a@b.c',
    password: 'secret-pw',
    fetchImpl: async () => json({}, 403),
  });
  await assert.rejects(client.login(), (err) => !err.message.includes('secret-pw'));
  const empty = createPodPointClient({ email: '', password: '', fetchImpl: async () => json({}) });
  await assert.rejects(empty.login(), /required/);
});

test('setSchedulesActive PUTs the schedules of the pod', async () => {
  const requests = [];
  const fetchImpl = async (url, init) => {
    requests.push({ url, init });
    return url.endsWith('/auth') ? json({ access_token: 't', user_id: 1 }) : json({}, 200);
  };
  const client = createPodPointClient({ email: 'a', password: 'b', fetchImpl });
  await client.setSchedulesActive('9', false);
  const put = requests.at(-1);
  assert.equal(put.init.method, 'PUT');
  assert.ok(put.url.endsWith('/pods/9/charge-schedules'));
  assert.deepEqual(JSON.parse(put.init.body).data[0].status, { is_active: false });
});

test('every request to Pod Point carries a deadline', async () => {
  const signals = [];
  const fetchImpl = async (url, init) => {
    signals.push(init.signal);
    if (url.endsWith('/auth')) return json({ access_token: 'tok', user_id: 42 });
    return json({ pods: [] });
  };
  const client = createPodPointClient({ email: 'a@b.c', password: 'pw', fetchImpl });
  await client.listPods();
  assert.equal(signals.length, 2);
  for (const signal of signals) assert.ok(signal instanceof AbortSignal);
});
