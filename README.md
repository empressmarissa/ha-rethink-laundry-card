# Rethink Laundry Card

A compact Home Assistant dashboard card for a washer and dryer connected through Rethink Laundry. Tap either appliance to see the programme, countdown, Remote Start state and controls. The card uses Home Assistant entities and has no external assets or cloud dependencies.

![Laundry card with both machines running](docs/running.png)

## Compatibility

This build expects both devices and the MQTT entities exposed by Rethink Laundry with extended controls. Use the server build with the settled wake check for both machines (0.4.3 or later) for dryer wake and restore. The option lists are specific to these models.

| Appliance | Model | Rethink profile |
| --- | --- | --- |
| Washer | LG F4X7011TBB | VCEWL2QEUK |
| Dryer | LG RHX7010TBB | SDH_X7_7008 |

Verify the physical Remote Start signal on each device using Rethink before enabling controls. Restrict command access to trusted Home Assistant and MQTT users. Anyone with access to the underlying services can bypass dashboard confirmations.

## Install the card

1. On Home Assistant 2026.11 or newer, open **Settings → Marketplace → Add from link**. For a published copy, enter its public GitHub repository URL. Connect GitHub if prompted. Select **Dashboard** if asked for the type, then install the card and reload your browser. The [built-in Marketplace](https://www.home-assistant.io/integrations/marketplace/) reads [hacs.json](hacs.json). The Rethink server is a separate HAOS app.
2. For a local checkout, you can instead copy [dist/rethink-laundry-card.js](dist/rethink-laundry-card.js) to the Home Assistant configuration folder under `www/`. Register `/local/rethink-laundry-card.js` as a JavaScript module in dashboard resources. Use only one resource for this card.
3. Edit your dashboard, choose **Add card → Manual**, and paste [examples/card.yaml](examples/card.yaml). Replace every example entity with the corresponding entity from the correct MQTT device. Keep the keys on the left. The card type is `custom:rethink-laundry-card`. Optionally add a top-level `controls_path` such as `/example/controls` to show an **All controls** shortcut to an existing HA view. Without this setting the shortcut is hidden.
4. For one-time scheduling, configure the helpers and automations below. Immediate controls can be used without scheduling by omitting the `plan` and `automation` entries for each device.

### Upgrading from a manual installation

Clear bookings and wait until both machines are idle. Back up the dashboard, resource configuration and automations. Keep the existing entity mappings and text helpers. Replace the old resource registration when switching to Marketplace, then reload the browser.

Update the scheduling automations as a pair before scheduling again. The old ready-only dryer automation cannot read new sleep-aware bookings. Disable the previous automation before enabling its replacement. Check the automation IDs in the card. Only one enabled automation may consume a given helper.

## Optional scheduling

Home Assistant [imports blueprints separately](https://contributors.home-assistant.io/marketplace/guides/blueprints/). The card can be closed after a booking is saved.

1. For each machine, create a dedicated **Text** helper with a maximum length of **255** under **Settings → Devices & services → Helpers**. Leave it empty. Use the actual helper ID as `plan` in the matching card section.
2. In **Settings → Automations & scenes → Blueprints**, import [washer.yaml](blueprints/washer.yaml) and [dryer.yaml](blueprints/dryer.yaml) from their published GitHub file links. For local testing, put them in `blueprints/automation/rethink_laundry/` under your HA configuration directory and reload automations.
3. Create one automation per machine from its blueprint. Choose its helper and the exact entities used in the corresponding card section. The input labels correspond to the card keys. Save, enable, and enter the actual automation entity ID as `automation` in the card.
4. Confirm the reported settings at the panel, keep Delay End at zero and use **Later → Schedule → Confirm time**. Check the displayed day and time. The time is the requested start in Home Assistant's time zone. Leave the door and controls alone. Tap the scheduled appliance to cancel.

<img src="docs/schedule.png" alt="Washer settings and scheduled time confirmation" width="320">

Both schedules handle observed sleep. When a machine goes to sleep with Remote Start still on, HA can wake it one minute before the booked time and restore the confirmed settings. HA cannot turn on Remote Start. The dryer wake sequence has only been simulated. Supervise the first use and check the physical panel. Both schedules require a fresh report and matching settings, skip missed starts, and never retry. A request alone does not establish that the appliance started. Check the phase and the physical panel. See the [operating guide](docs/operation.md).

## Development

The checked-in module is self-contained. Rebuild it with Node.js. The Python generator builds both blueprints and the example from the tested scheduling logic. Neither Python nor Node.js is needed on the HA host for the installed card.

```sh
npm ci
npx playwright install chromium
python3 -m venv .venv
. .venv/bin/activate
python3 -m pip install -r requirements-dev.txt
npm run build
npm run blueprints
npm test
```

The browser tests use generated states and mock all services. The Python tests check both the scheduler and the generated blueprint YAML against simulated clocks and entity changes. Generated screenshots go to `test-results/`.

- `src/` contains the live card, styles and builder. The builder extracts visual components and model tables from `mockups/laundry-room.html`. The mockup page itself never runs in Home Assistant.
- `laundry_card/` contains the scheduler, entity domains, programme options for both machines and the blueprint generator. Keep the option tables aligned with the Rethink drivers.
- `dist/` contains the single [Marketplace module](https://contributors.home-assistant.io/marketplace/guides/dashboard/). Include the rebuilt file when tagging a release. Blueprint updates are imported separately.

To uninstall, cancel future starts, disable the matching automations, remove the dashboard card and its resource, then remove only the helpers and automations dedicated to it. This leaves Rethink and its MQTT devices in place.
