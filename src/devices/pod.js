// -----------------------------------------------------------------------------
// Device type: POD POINT CHARGING STATION (one Gladys device per pod).
//
// Features:
//   - allow-charging (switch, controllable): on = the charger is enabled, the
//     vehicle can charge now; off = the charge schedules are active and limit
//     the charge to their time windows (the Home Assistant component does the
//     same). This is the only command the Pod Point API exposes.
//   - plugged / charging (read-only): a vehicle is connected / is charging.
//
// The external id uses the pod id of the cloud, never its name.
// -----------------------------------------------------------------------------

import {
  DEVICE_FEATURE_CATEGORIES,
  DEVICE_FEATURE_TYPES,
  DEVICE_POLL_FREQUENCIES,
} from '@gladysassistant/integration-sdk';

export const DEVICE_TYPE = 'pod';

export const FEATURE = {
  ALLOW_CHARGING: 'allow-charging',
  PLUGGED: 'plugged',
  CHARGING: 'charging',
};

/**
 * Discovery payload of one pod.
 * @param {object} gladys SDK instance
 * @param {{ id: string, name: string }} pod normalized pod
 */
export function buildDevice(gladys, pod) {
  const ids = gladys.externalIds(DEVICE_TYPE, pod.id);
  return {
    name: pod.name,
    external_id: ids.device,
    should_poll: true,
    poll_frequency: DEVICE_POLL_FREQUENCIES.EVERY_MINUTES,
    features: [
      {
        name: 'Allow charging',
        external_id: ids.feature(FEATURE.ALLOW_CHARGING),
        category: DEVICE_FEATURE_CATEGORIES.SWITCH,
        type: DEVICE_FEATURE_TYPES.SWITCH.BINARY,
        min: 0,
        max: 1,
        read_only: false,
        has_feedback: true,
        keep_history: true,
      },
      {
        name: 'Vehicle plugged in',
        external_id: ids.feature(FEATURE.PLUGGED),
        category: DEVICE_FEATURE_CATEGORIES.CHARGING_STATION,
        type: DEVICE_FEATURE_TYPES.CHARGING_STATION.CONNECTOR_STATUS,
        min: 0,
        max: 1,
        read_only: true,
        has_feedback: false,
        keep_history: true,
      },
      {
        name: 'Charging',
        external_id: ids.feature(FEATURE.CHARGING),
        category: DEVICE_FEATURE_CATEGORIES.CHARGING_STATION,
        type: DEVICE_FEATURE_TYPES.CHARGING_STATION.CHARGING_STATE,
        min: 0,
        max: 1,
        read_only: true,
        has_feedback: false,
        keep_history: true,
      },
    ],
  };
}

/** The states of a pod, ready for publishChangedStates. */
export function podStates(gladys, pod) {
  const ids = gladys.externalIds(DEVICE_TYPE, pod.id);
  return [
    {
      device_feature_external_id: ids.feature(FEATURE.ALLOW_CHARGING),
      state: pod.schedulesActive ? 0 : 1,
    },
    { device_feature_external_id: ids.feature(FEATURE.PLUGGED), state: pod.plugged ? 1 : 0 },
    { device_feature_external_id: ids.feature(FEATURE.CHARGING), state: pod.charging ? 1 : 0 },
  ];
}
