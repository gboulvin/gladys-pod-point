// -----------------------------------------------------------------------------
// Pod Point cloud client.
//
// Pod Point has no local API: the app talks to a cloud REST API, and so does
// this client. The endpoints follow the `podpointclient` library used by the
// Home Assistant component. The code reads the answers defensively, because
// the API is not documented. `fetch` is injected so the tests never touch the
// network.
//
// The password is only kept in memory, and never logged.
// -----------------------------------------------------------------------------

export const API_BASE_URL = 'https://mobile-api.pod-point.com/api3/v5';

// `fetch` alone waits up to 5 minutes for a silent server: every request
// gives up after this deadline.
export const REQUEST_TIMEOUT_MS = 15_000;

// Pod statuses (`statuses[0].key_name`) where a vehicle is plugged in.
const PLUGGED_STATUSES = new Set([
  'pending',
  'charging',
  'connected-waiting-for-schedule',
  'suspended-ev',
  'suspended-evse',
]);

export class PodPointError extends Error {
  constructor(message, status) {
    super(message);
    this.name = 'PodPointError';
    this.status = status;
  }
}

/**
 * Reduce a raw pod of the API to what the integration uses.
 * @param {Record<string, any>} raw pod as returned by the API
 */
export function normalizePod(raw) {
  const status = raw.statuses?.[0]?.key_name ?? 'unknown';
  const schedules = raw.charge_schedules ?? [];
  return {
    id: String(raw.id),
    name: raw.name || raw.ppid || `Pod ${raw.id}`,
    status,
    plugged: PLUGGED_STATUSES.has(status),
    charging: status === 'charging',
    // A pod with no schedule has nothing that could block the charge.
    schedulesActive: schedules.some((s) => s.status?.is_active ?? s.is_active ?? false),
    schedules,
  };
}

export function createPodPointClient({ email, password, fetchImpl = fetch }) {
  let session = null;

  async function request(path, { method = 'GET', body, auth = true } = {}) {
    const headers = { 'Content-Type': 'application/json', Accept: 'application/json' };
    if (auth) {
      headers.Authorization = `Bearer ${session.token}`;
    }
    const response = await fetchImpl(`${API_BASE_URL}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
    if (!response.ok) {
      throw new PodPointError(`Pod Point answered HTTP ${response.status}`, response.status);
    }
    return response.status === 204 ? null : response.json();
  }

  async function login() {
    if (!email || !password) {
      throw new PodPointError('Email and password are required', 401);
    }
    const data = await request('/auth', { method: 'POST', body: { email, password }, auth: false });
    const token = data?.access_token ?? data?.sessions?.access_token;
    const userId = data?.user_id ?? data?.sessions?.user_id ?? data?.users?.id;
    if (!token || !userId) {
      throw new PodPointError('Pod Point refused the login (two-step login is not supported)', 401);
    }
    session = { token, userId };
  }

  // Run an authenticated call, logging in first and once more on a 401.
  async function authed(call) {
    if (!session) {
      await login();
    }
    try {
      return await call();
    } catch (err) {
      if (err instanceof PodPointError && err.status === 401) {
        await login();
        return call();
      }
      throw err;
    }
  }

  return {
    login,
    async listPods() {
      const data = await authed(() =>
        request(
          `/users/${session.userId}/pods?perpage=all&include=statuses,price,model,unit_connectors,charge_schedules`,
        ),
      );
      return (data?.pods ?? []).map(normalizePod);
    },
    // Enable or lift every schedule of the pod. An active schedule limits the
    // charge to its time windows: lifting them lets the vehicle charge now.
    async setSchedulesActive(podId, active) {
      await authed(() =>
        request(`/pods/${podId}/charge-schedules`, {
          method: 'PUT',
          body: { data: [{ status: { is_active: active } }] },
        }),
      );
    },
  };
}
