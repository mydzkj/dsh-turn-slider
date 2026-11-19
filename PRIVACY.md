# Privacy

The Turn Preview Slider plugin runs inside the DeepSeek Harness Web client.

- It does not make network requests.
- It does not upload, transmit, or share conversation content.
- It does not collect telemetry, analytics, usage data, or identifiers.

To render the rail and previews, the plugin reads turn metadata and conversation content locally from the current DSH page. Settings, an optional custom tick sound, turn memory, and per-session preview pin state are stored in the browser's `localStorage` on this device. Clearing site data removes them.

The DSH host itself may communicate with the model provider; that is outside this plugin and governed by DSH's own privacy terms.
