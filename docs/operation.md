# Operating the card

Tap the washer or dryer to see its reported programme and options. **Remote ready** requires a recent standby report, power on, a verified Remote Start signal and an available Start button. Apply or clear staged changes first. **Quiet** shows historical power while the appliance has no live status.

## Wake and review

When the device reports Off, Sleep or Quiet and Rethink offers Power on, the card can display **Wake washer** or **Wake dryer**. Confirm once with the machine idle and closed. Keep the dialog open while the machine wakes. This action only requests power. Wait for fresh standby and Remote Start readings. If the machine clears Remote Start, enable it at the panel.

A wake can restore the default programme. **Before sleep** shows a suggestion only when HA history confirms that the same device left standby with Remote Start on and all relevant options can be read. **Use settings** fills the form. Check the programme and values, press **Apply settings**, and confirm the reported settings at the panel. You can also choose the desired settings manually. No history value authorizes a cycle.

## Start now or later

Check the load, closed door and actual panel settings before confirming a start. Use the physical panel for maintenance. The washer's native Delay End must be zero.

- **Now** requests the reported programme after confirmation.
- **Later** schedules one attempt for today or tomorrow in Home Assistant's time zone. The chosen time is when HA requests Start. The card rejects missing and ambiguous times during clock changes.
- Tap a scheduled appliance to change the time or cancel. Once the device is asleep or preparing, cancel and make a new booking from fresh standby to change it. Cancellation cannot recall a command already sent.

## How both schedules handle sleep

1. HA must observe a transition to Off or Sleep with the original Remote Start signal still on. Losing a connection alone never authorizes wake.
2. One minute before the booking, HA can send Power on once. It requires a verified profile, fresh standby and Remote Start after waking.
3. If the machine returns to the booked programme or its expected default (AI Wash or AI Dry), HA restores changed options and checks the full reported selection. An unexpected programme, lost Remote Start, rejected settings or failed confirmation prevents a start.
4. At the due minute, HA checks that readings are recent, settings still match, no choices are pending, and Start is available. It consumes the booking before pressing Start. A skipped start is never retried. Check the actual phase and command status if in doubt.

The washer wake and scheduled start have been observed on hardware. Dryer wake and restore, including timed drying, have been tested with simulated reports only. If the dryer wakes on a different default, the schedule skips the start. Keep the first use supervised.
