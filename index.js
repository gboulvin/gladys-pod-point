// -----------------------------------------------------------------------------
// Entry point of the Gladys external integration Pod Point.
//
// SDK wiring only: the SDK handles the connection, auth and reconnection, the
// handlers are registered BEFORE connect(), and the Pod Point logic lives in
// src/. The Pod Point API is a cloud API: there is no local transport.
// -----------------------------------------------------------------------------

import { GladysIntegration, logger } from '@gladysassistant/integration-sdk';
import { normalizeConfig } from './src/config.js';
import { createPodService } from './src/devices/index.js';
import { FEATURE } from './src/devices/pod.js';
import { SCENE_ACTIONS } from './src/scenes.js';
import { WIDGETS, refreshWidgets } from './src/widgets.js';

const gladys = new GladysIntegration();
const service = createPodService(gladys);
service.configure(normalizeConfig());

const NOT_CONNECTED = {
  en: 'Could not reach Pod Point: check the email and password.',
  fr: 'Pod Point est injoignable : vérifiez l’e-mail et le mot de passe.',
  de: 'Pod Point ist nicht erreichbar: E-Mail und Passwort prüfen.',
  es: 'No se pudo contactar con Pod Point: revise el correo y la contraseña.',
};

// Discovery: one device per pod of the account.
gladys.onScanRequest(async () => {
  logger.info('onScanRequest -> publishing discovered devices');
  await gladys.publishDiscoveredDevices(await service.discover());
});

// Command: the user toggles "Allow charging".
gladys.onSetValue(async (device, feature, value) => {
  logger.info(`onSetValue <- ${feature.external_id} = ${value}`);
  if (!feature.external_id.endsWith(`:${FEATURE.ALLOW_CHARGING}`)) {
    throw new Error(`No command handler for ${feature.external_id}`);
  }
  await service.setChargeAllowed(device.external_id, value === 1);
});

// Polling: Gladys polls once a minute, the service answers from its cache.
gladys.onPoll(async (device) => {
  await service.poll(device);
});

// Configuration screen button: check the credentials.
gladys.onAction('test_connection', async () => {
  const count = await service.testConnection();
  return {
    en: `Connected to Pod Point: ${count} charging station(s) found.`,
    fr: `Connecté à Pod Point : ${count} borne(s) trouvée(s).`,
    de: `Mit Pod Point verbunden: ${count} Ladestation(en) gefunden.`,
    es: `Conectado a Pod Point: ${count} cargador(es) encontrado(s).`,
  };
});

for (const [actionKey, handler] of Object.entries(SCENE_ACTIONS)) {
  gladys.onSceneAction(actionKey, (fields) => handler(gladys, { fields, service }));
}

for (const [widgetKey, widget] of Object.entries(WIDGETS)) {
  gladys.onWidgetGet(widgetKey, (request) => widget.get(gladys, { ...request, service }));
  gladys.onWidgetAction(widgetKey, (actionKey, params, { settings }) =>
    widget.action(gladys, { actionKey, params, settings, service }),
  );
}

// Report whether the Pod Point account answers, in the Configuration screen.
async function reportStatus() {
  try {
    await service.getPods({ force: true });
    await gladys.setConnectionStatus(true);
  } catch (err) {
    logger.error('Pod Point is not reachable', err.message);
    await gladys.setConnectionStatus(false, NOT_CONNECTED).catch(() => {});
  }
}

gladys.onConfigUpdated(async (newConfig) => {
  logger.info('onConfigUpdated -> new configuration received');
  service.configure(normalizeConfig(newConfig));
  await reportStatus();
  refreshWidgets(gladys);
});

gladys.on('connected', async () => {
  try {
    service.configure(normalizeConfig(await gladys.getConfig()));
    await reportStatus();
    refreshWidgets(gladys);
  } catch (err) {
    logger.error('Post-connection initialization failed', err);
  }
});

gladys.handleShutdown((signal) => {
  logger.info(`Received ${signal} -> graceful shutdown`);
});

logger.info('Starting the Pod Point integration...');
gladys.connect().catch((err) => {
  logger.error('Initial connection failed', err);
  process.exit(1);
});
