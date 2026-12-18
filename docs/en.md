# Pod Point

Pod Point EV chargers for Gladys Assistant: see whether a vehicle is plugged in or charging, charge now or follow the schedule.

## Installation

In Gladys, open **Integrations**, then the external integrations store. Search for **Pod Point** and click **Install**. Wait for the container to start.

## Configuration

Open the **Configuration** tab and enter the email and password of your Pod Point app account. Set the refresh interval (120 s by default, one minute minimum). Click **Test the connection**: the integration tells how many charging stations it found. The service is cloud only (Pod Point has no local API), and Pod Point is a UK service. Two-step SMS login is not supported.

## Devices

Run a scan in the **Devices** tab to add each charging station. A station has three features: **Allow charging** (switch), **Vehicle plugged in** and **Charging** (read only). Turning **Allow charging** on lifts the charge schedules, so the vehicle can charge now. Turning it off activates them again: the charge follows its time windows.

## Scenes and dashboards

**Triggers**: _Charge started_ and _Charge stopped_, with the station name as variable (`pod`). **Actions**: _Charge now_ and _Follow the charge schedule_, with the _Charging allowed_ output. **Widget**: _Pod Point stations_ shows the status of each station, with buttons to charge now or follow the schedule.

## Limits

The Pod Point API is not documented: the integration follows the one used by the Home Assistant component, and it is not guaranteed. The data is refreshed at the chosen interval, not instantly.

## Help

A question or a problem? Ask on the [Gladys community forum](https://community.gladysassistant.com) or open an issue on the [GitHub repository](https://github.com/gboulvin/gladys-pod-point/issues).
