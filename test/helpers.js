// Shared test helpers: a fake Pod Point cloud client, no network involved.

export function makePod(overrides = {}) {
  return {
    id: '101',
    name: 'Home pod',
    status: 'available',
    plugged: false,
    charging: false,
    schedulesActive: true,
    schedules: [],
    ...overrides,
  };
}

/** A client double: `state.pods` is what the cloud answers, `calls` what it received. */
export function fakeClientFactory(state) {
  state.calls = [];
  return () => ({
    async login() {
      state.calls.push(['login']);
    },
    async listPods() {
      state.calls.push(['listPods']);
      return state.pods.map((pod) => ({ ...pod }));
    },
    async setSchedulesActive(podId, active) {
      state.calls.push(['setSchedulesActive', podId, active]);
      state.pods = state.pods.map((pod) =>
        pod.id === podId ? { ...pod, schedulesActive: active } : pod,
      );
    },
  });
}
