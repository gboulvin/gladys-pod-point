// -----------------------------------------------------------------------------
// Dashboard widget `pods_status`: one status line per charging station, and a
// button to charge now or to go back to the schedules. The content is
// declarative (no HTML); `params` of the buttons are declared here and sent
// back as-is by the core.
// -----------------------------------------------------------------------------

import { createLogger, WIDGET_COLORS } from '@gladysassistant/integration-sdk';
import { DEVICE_TYPE } from './devices/pod.js';

const logger = createLogger({ name: 'widgets' });

export const PODS_STATUS_WIDGET = 'pods_status';

export const WIDGET_ACTIONS = { CHARGE_NOW: 'charge_now', RESTRICT: 'restrict' };

const STATUS_TEXT = {
  charging: {
    value: {
      en: 'Charging',
      fr: 'En charge',
      de: 'Lädt',
      es: 'Cargando',
    },
    color: WIDGET_COLORS.SUCCESS,
  },
  plugged: {
    value: {
      en: 'Plugged in',
      fr: 'Branché',
      de: 'Angeschlossen',
      es: 'Conectado',
    },
    color: WIDGET_COLORS.INFO,
  },
  idle: {
    value: {
      en: 'Available',
      fr: 'Disponible',
      de: 'Verfügbar',
      es: 'Disponible',
    },
    color: WIDGET_COLORS.NEUTRAL,
  },
};

function podStatus(pod) {
  if (pod.charging) {
    return STATUS_TEXT.charging;
  }
  return pod.plugged ? STATUS_TEXT.plugged : STATUS_TEXT.idle;
}

export const WIDGETS = {
  [PODS_STATUS_WIDGET]: {
    async get(gladys, { service }) {
      logger.debug(`onWidgetGet <- ${PODS_STATUS_WIDGET}`);
      const pods = await service.getPods();
      if (pods.length === 0) {
        return {
          ttl_seconds: 120,
          components: [
            {
              type: 'text',
              text: {
                en: 'No charging station found.',
                fr: 'Aucune borne trouvée.',
                de: 'Keine Ladestation gefunden.',
                es: 'No se encontró ningún cargador.',
              },
            },
          ],
        };
      }
      const components = [
        {
          type: 'status',
          items: pods.map((pod) => ({
            label: pod.name,
            icon: 'zap',
            ...podStatus(pod),
          })),
        },
      ];
      for (const pod of pods) {
        const device = gladys.externalIds(DEVICE_TYPE, pod.id).device;
        // Labels stay short (24 characters at most): the pod name is a heading,
        // and the action keys carry the pod id, as a key can appear only once.
        if (pods.length > 1) {
          components.push({ type: 'text', text: pod.name, variant: 'caption' });
        }
        components.push({
          type: 'button',
          label: {
            en: 'Charge now',
            fr: 'Charger maintenant',
            de: 'Jetzt laden',
            es: 'Cargar ahora',
          },
          icon: 'play',
          style: 'primary',
          action: { key: `${WIDGET_ACTIONS.CHARGE_NOW}_${pod.id}`, params: { device } },
        });
        components.push({
          type: 'button',
          label: {
            en: 'Follow schedule',
            fr: 'Suivre programmation',
            de: 'Zeitplan befolgen',
            es: 'Seguir programación',
          },
          icon: 'clock',
          style: 'secondary',
          action: { key: `${WIDGET_ACTIONS.RESTRICT}_${pod.id}`, params: { device } },
        });
      }
      // The cached pods are refreshed at the poll interval: a short TTL is enough.
      return { ttl_seconds: 120, components };
    },

    async action(_gladys, { actionKey, params, service }) {
      logger.info(`onWidgetAction <- ${PODS_STATUS_WIDGET}.${actionKey}`);
      if (actionKey.startsWith(`${WIDGET_ACTIONS.CHARGE_NOW}_`)) {
        await service.setChargeAllowed(params.device, true);
        return {
          en: 'Charging is allowed now.',
          fr: 'La charge est autorisée maintenant.',
          de: 'Das Laden ist jetzt erlaubt.',
          es: 'La carga está permitida ahora.',
        };
      }
      if (actionKey.startsWith(`${WIDGET_ACTIONS.RESTRICT}_`)) {
        await service.setChargeAllowed(params.device, false);
        return {
          en: 'The charge follows its schedule again.',
          fr: 'La charge suit de nouveau sa programmation.',
          de: 'Das Laden folgt wieder dem Zeitplan.',
          es: 'La carga vuelve a seguir su programación.',
        };
      }
      // Throwing acks the action as failed: the message reaches the user.
      throw new Error(`Unknown widget action: ${actionKey}`);
    },
  },
};

/** Ask the core to re-pull every widget now instead of waiting for the TTL. */
export function refreshWidgets(gladys) {
  for (const key of Object.keys(WIDGETS)) {
    gladys.requestWidgetRefresh(key);
  }
}
