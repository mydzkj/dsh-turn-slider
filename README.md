**English** | [中文](README.zh.md)

# Turn Preview Slider (轮次预览滑杆)

> **Unofficial community plugin.** This project is developed independently and is not affiliated with, endorsed by, or sponsored by DeepSeek. “DeepSeek” and “DSH” are used only to describe compatibility.
>
> **非官方社区插件。** 本项目由个人独立开发，与 DeepSeek 官方无隶属、认可或赞助关系；“DeepSeek”和“DSH”仅用于说明兼容性。

Short name: **Turn Slider**. Public product name: **DSH Turn Slider**. Repository: **[dsh-turn-slider](https://github.com/mydzkj/dsh-turn-slider)**.

A slim, magnetic rail for the DeepSeek Harness conversation: one colored tick per turn, a draggable magnifier that shows and jumps to a turn number, a delayed preview of both speakers, keyboard navigation and a short tech tick for every crossing.

Compatibility: DSH `^0.4.0-alpha.1` (0.4.0-alpha.1 and later compatible 0.4.x releases).

## Install

DSH installs this plugin from a **local bundle directory**; **Plugins → Add plugin** does not accept a GitHub URL directly.

### Test a GitHub release

1. Download the plugin ZIP from [Releases](https://github.com/mydzkj/dsh-turn-slider/releases/latest).
2. Extract it to a local folder.
3. In DSH, open **Plugins → Add plugin** and choose that folder.
4. Refresh DSH; restart it if the client module is still cached.

To remove it, use **Plugins** and uninstall the `DSH Turn Slider` row.

### Local development

Clone the repository or use a local checkout, then add that directory with **Plugins → Add plugin**. After editing `client.js` or other client files, refresh DSH; restart if the old module remains cached.

> Do not paste the repository or release page URL into Add plugin; it expects a local directory. The GitHub release ZIP/source download is only the transport.

### Documentation

- Chinese manual: [PDF](docs/轮次预览滑杆插件说明.pdf) · [Word](docs/轮次预览滑杆插件说明.docx)
- Full Chinese README: [README.zh.md](README.zh.md)

## Use

- Click a tick to jump to that turn.
- Drag along the rail or grab the number pill: the number follows your pointer. The number is display-only — it cannot be typed into, edited or copied.
- Above about 60 turns the rail switches to adaptive ticks: only every Nth turn mark is drawn, so the rail keeps a stable length and readable spacing while every turn stays reachable by dragging or the arrow keys.
- Hover a tick for 0.275 s to open the preview card; hovering the current turn's number lens opens that preview immediately. Use the card's `−` / `+` buttons for 9–36 px text. The card stays where it is; drag its title bar to move it, and set its background to any 6-digit hex (default `#757575`) in the gear.
- Click the magnifier above the pause button, the magnifier beside the preview pin, or **Find** in the preview's text-selection context menu to open session search. Search covers the current session's loaded text messages from you and DSH. **Exact** is the default and ignores letter case (whitespace runs and line breaks match as one space); **Fuzzy** matches the query's characters in order. Results start at the most recent turn; each shows the speaker, local date/time, and up to six highlighted lines of context, and is navigated with ▲ / ▼.
- Click **Jump** beside the search-mode buttons to return the preview to that result's turn and move the real conversation to the start of that turn. While search stays active, every matching text node in the currently loaded conversation is highlighted in the page, and the highlights scroll natively with the transcript instead of following only the slider's active turn. Switching the find button off or pressing Escape clears all page highlights.
- The search box remembers up to **12 distinct recent searches per conversation**, newest first. A query is recorded only when you confirm a search (Enter, ▲/▼, Jump, mode switch, or selecting a history entry) or when search ends (the input loses focus or the search closes or auto-hides); pauses while typing no longer create intermediate entries. Focus or click the box to choose an entry from its history list. Each history row has its own **×** delete button at the far right: it is pale at rest, turns red on hover or keyboard focus, and removes only that entry. **Clear memory** appears in red at the bottom of the list and in the search box's right-click menu; it clears only the current conversation's history and does not change the global setting.
- In the gear, **Search history** sits below **Preview pin**. **Remember** is the default and remembers the 12 most recent searches per conversation. **Clear** requires a 1.2 s hold; after it takes effect it stays selected, clears search memory for every conversation, and stops recording new searches. Select **Remember** to enable recording again.
- The pushpin beside the preview title keeps the card from auto-hiding; it is red when pinned and pale gray when not. The state is remembered per session. In the gear, **Preview pin** shows a pill-shaped **Reset all** button: hold it for 1.2 s; after the threshold it turns `#98FF98` until release, then restores and resets every session's preview to auto-hide. It is a momentary action, not a mode; releasing early does nothing. When the pointer leaves the plugin, a pinned card settles on the current slider turn and stays visible; content still follows the pointer while inside.
- In the gear, **Start marker** shows or hides a 4 px dot, in the turn's tick color, at the start of each turn's user content. It defaults to shown. The two speaker name fields use the same accent colors as the preview's speaker labels, and follow the preview background's light/dark palette.
- When the loaded conversation timeline carries timing for the previewed turn, each speaker label in the preview is followed by the local date and time (`YYYY-MM-DD HH:mm`); hover the date for the exact local timestamp. The user date/time is the turn start and the DSH date/time is the turn end. Prompt and response text are unchanged; a turn still outside the loaded timeline shows no date until it is paged in.
- **Turn memory** defaults to **Clear**. Choose **Keep** to remember each session's turn separately and restore it when you return to that session, including after a DSH restart. Returning also scrolls the transcript back to the remembered turn, quietly (no tick sound and no preview card). Pausing or choosing Clear disables memory and returns the rail to the latest turn.
- At the **latest turn**, press and hold the last tick or the number pill for **1.2 s** to scroll to the very end of that turn's content; holding any other turn does nothing. A small `⇣` button above the gear is always available and smooth-scrolls to the end of the latest turn from any rail position (clicking it also selects that latest turn). If the last turn is already active, pressing `End` does the same. Moving the pointer before 1.2 s cancels the hold and keeps normal dragging.
- With the rail focused, `↑` / `↓` move one turn and `PageUp` / `PageDown` move ten.
- Click `»` / `‖` at the top to resume or pause; the gear changes side, sound, preview background, start marker, turn memory and labels, and opens the Plugins page for removal.

## Notes

- The rail docks right by default; when DSH's native right-edge turn rail is visible it docks left so the two never overlap. The gear lets you force Auto, Left or Right.
- Turn previews come from the Host's `turnOutline` projection, so they also describe turns whose events are no longer loaded; those jumps try to page history in, and show a hint when the turn still cannot be reached.
- A custom tick may be a WAV or MP3 up to 20 KB; playback stops at 2 s. Clearing it restores the synthesized tick.
- The preview card is opaque, so it does not blur the transcript underneath; this keeps dragging cheap.
- Turn memory is keyed by the DSH session id under `dsh.turn-scrubber.turn-memory.v1`; the mode lives with the other settings. On return it restores the rail turn and scrolls the transcript to that row; it does not replay the jump sound or open the preview.
- The memory map is shared by every workspace in the same DSH Web profile/origin, so two workspaces in one GUI keep independent entries by session id. Separate browser profiles or origins have separate storage.
- Only the primary conversation surface runs the restore scroll; a background workspace does not page its own history, and start-marker scanning pauses while a restore is loading.
- After a remembered return, image/layout loading can still fire transcript scroll events. The rail ignores those until you scroll the transcript, use the rail, or type in the composer, so a slow-loading long session cannot silently replace the remembered turn with a nearby recent one.
- Nothing is sent off the machine. Settings and the optional small sound live in this browser's local storage.

## License

This project is source-available under the [MIT + No Capture License (MITNC-1.1)](LICENSE), with `SPDX-License-Identifier: LicenseRef-MITNC-1.1`. It is **not OSI-approved open source**. `NC` stands for **No Capture**, not NonCommercial. The authoritative text is [the-shop/mitnc v1.1](https://github.com/the-shop/mitnc/blob/v1.1/LICENSE); the copy in this repository only changes the copyright holder line.

## Privacy

This plugin does not make network requests, upload conversation content, or collect telemetry. Settings, an optional custom tick sound, turn memory, and preview pin state stay in this browser's localStorage. See [PRIVACY.md](PRIVACY.md) for details.
