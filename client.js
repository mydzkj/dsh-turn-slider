window.__ModuleLoader__.load({
  id: 'dsh-turn-slider',
  factory(require) {
    const React = require('react')
    const ReactDOM = require('react-dom')
    const h = React.createElement
    const {
      useCallback, useEffect, useId, useMemo, useRef, useState, useSyncExternalStore,
    } = React

    const SETTINGS_KEY = 'dsh.turn-scrubber.settings.v1'
    const TURN_MEMORY_KEY = 'dsh.turn-scrubber.turn-memory.v1'
    const SEARCH_HISTORY_KEY = 'dsh.turn-scrubber.search-history.v1'
    const HINT_KEY = 'dsh.turn-scrubber.hint.v1'
    const MAX_BASE_TICKS = 48
    const DENSE_THRESHOLD = 60
    const HEX_COLOR = /^#[0-9a-fA-F]{6}$/
    const FONT_MIN = 9
    const FONT_MAX = 36
    const FONT_DEFAULT = 12
    const HOVER_DELAY = 275
    const SOUND_LIMIT = 20 * 1024
    const SOUND_PLAY_LIMIT = 2000
    const SEARCH_CARD_MIN_HEIGHT = 220
    const SEARCH_CARD_MAX_HEIGHT = 460
    const SEARCH_LINE_UNITS = 23.5
    const MAX_SEARCH_HISTORY = 12

    /** Five-colour cycle: garnet, electric blue, warm green, amber, silver. */
    const PALETTE = [
      { bar: '#C2434F', glow: '#FF6B7A', grad: 'linear-gradient(160deg,#C2434F 0%,#6E1622 100%)' },
      { bar: '#3FA9F5', glow: '#7CD4FF', grad: 'linear-gradient(160deg,#2D8FE0 0%,#0F5F9E 100%)' },
      { bar: '#5FBF8A', glow: '#8BE8BA', grad: 'linear-gradient(160deg,#3A9E6C 0%,#1F6B49 100%)' },
      { bar: '#F09A3E', glow: '#FFC274', grad: 'linear-gradient(160deg,#E08A2A 0%,#9A4E0C 100%)' },
      { bar: '#C3CBD8', glow: '#EDF2F8', grad: 'linear-gradient(160deg,#94A3B8 0%,#475569 100%)' },
    ]

    // 3D pushpin artwork from the user's reference, tinted to the preview pin colors.
    const PIN_ACTIVE_SRC = 'data:image/png;base64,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'
    const PIN_INACTIVE_SRC = 'data:image/png;base64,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'

    const TEXT = {
      en: {
        'rail.label': 'Turn Preview Slider',
        'rail.enable': 'Resume Turn Preview Slider',
        'rail.pause': 'Pause Turn Preview Slider',
        'rail.settings': 'Turn Preview Slider settings',
        'search.find': 'Find in this conversation',
        'search.exit': 'Click to exit search',
        'search.title': 'Search this conversation',
        'search.input': 'Search this conversation',
        'search.placeholder': 'Search this conversation…',
        'search.exact': 'Exact',
        'search.fuzzy': 'Fuzzy',
        'search.mode': 'Search mode',
        'search.exactHint': 'Exact phrase, case-insensitive',
        'search.fuzzyHint': 'Fuzzy: matched characters in order, case-insensitive',
        'search.previous': 'Previous match',
        'search.next': 'Next match',
        'search.position': '{current} / {total}',
        'search.emptyHint': 'Type to search. Results start from the most recent turn.',
        'search.noResults': 'No matches',
        'search.contextFind': 'Find',
        'search.jump': 'Jump',
        'search.jumpHint': 'Jump to this result’s turn and highlight it in the conversation',
        'search.clearHistory': 'Clear memory',
        'search.removeHistory': 'Remove this search history entry',
        'search.historyLabel': 'Recent searches',
        'search.historyClearedSession': 'Cleared search memory for this conversation.',
        'rail.lens': 'Drag the number area to scrub',
        'rail.bottomHint': 'Hold 1.2 s at the latest turn to show its very end',
        'rail.toBottom': 'Jump to the end of the latest turn',
        'rail.hint': 'Drag to jump · hold 0.275 s to preview · arrows/PageUp/PageDown',
        'rail.turn': 'Turn {turn}',
        'preview.user': 'You',
        'preview.agent': 'DSH',
        'preview.noPrompt': 'No text prompt in this turn',
        'preview.noResponse': 'No reply yet',
        'preview.sound': 'Slider sound: click to choose a custom sound, double-click to mute or enable',
        'preview.pin': 'Click to make the preview persistent; it will not auto-hide',
        'preview.unpin': 'Click to turn off persistent preview; it can auto-hide again',
        'preview.move': 'Drag this header to move the preview',
        'preview.smaller': 'Smaller text',
        'preview.larger': 'Larger text',
        'settings.title': 'Turn Preview Slider',
        'settings.position': 'Dock mode',
        'settings.auto': 'Auto',
        'settings.left': 'Left',
        'settings.right': 'Right',
        'settings.sound': 'Sound',
        'settings.bg': 'Card color',
        'settings.bgInvalid': 'Use a 6-digit hex color such as #757575.',
        'settings.default': 'Default',
        'settings.custom': 'Custom',
        'settings.muted': 'Mute',
        'settings.choose': 'Choose WAV/MP3',
        'settings.clear': 'Clear',
        'settings.labels': 'Speakers',
        'settings.user': 'You label',
        'settings.agent': 'DSH label',
        'settings.marker': 'Start mark',
        'settings.show': 'Show',
        'settings.hide': 'Hide',
        'settings.shown': 'Shown',
        'settings.hidden': 'Hidden',
        'settings.memory': 'Memory',
        'settings.keep': 'Keep',
        'settings.clearMemory': 'Clear',
        'settings.previewPin': 'Preview pin',
        'settings.pinReset': 'Reset all',
        'settings.pinResetHint': 'Hold 1.2 s to reset all preview windows to auto-hide',
        'settings.pinResetDone': 'All preview windows reset to auto-hide',
        'settings.searchHistory': 'Search history',
        'settings.rememberSearch': 'Remember',
        'settings.clearSearch': 'Clear',
        'settings.searchHistoryRememberHint': 'Remember the 12 most recent searches',
        'settings.searchHistoryClearHint': 'Hold 1.2 s to clear search history',
        'settings.searchHistoryCleared': 'Search history cleared. New searches will not be remembered.',
        'settings.searchHistoryEnabled': 'Search history memory enabled.',
        'settings.remove': 'Uninstall…',
        'settings.removeHint': 'Opens the Plugins page; remove "Turn Preview Slider" there.',
        'settings.close': 'Close',
        'preview.status': 'Sound: {sound}\u00A0\u00A0\u00A0Mark: {marker}\u00A0\u00A0\u00A0Memory: {memory}',
        'sound.tooBig': 'Sound file must be 20 KB or smaller.',
        'sound.badType': 'Choose a .wav or .mp3 file.',
        'sound.duration': 'Longer than 2 s: playback is cut at 2 s.',
        'sound.saved': 'Custom tick saved.',
        'sound.cleared': 'Synthesized tick restored.',
        'jump.notLoaded': 'That turn is not loaded yet; scroll up in the conversation to load it.',
        'jump.paging': 'Loading earlier turns…',
      },
      zh: {
        'rail.label': '轮次预览滑杆',
        'rail.enable': '启用轮次预览滑杆',
        'rail.pause': '暂停轮次预览滑杆',
        'rail.settings': '轮次预览滑杆设置',
        'search.find': '在本会话中查找',
        'search.exit': '点击按钮退出查找',
        'search.title': '查找本会话',
        'search.input': '查找本会话内容',
        'search.placeholder': '输入关键词查找本会话内容…',
        'search.exact': '精确',
        'search.fuzzy': '模糊',
        'search.mode': '查找方式',
        'search.exactHint': '精确查找：连续短语，字母不区分大小写',
        'search.fuzzyHint': '模糊查找：按顺序匹配字符，字母不区分大小写',
        'search.previous': '上一个结果',
        'search.next': '下一个结果',
        'search.position': '{current} / {total}',
        'search.emptyHint': '输入关键词开始查找，结果从最近轮次开始显示。',
        'search.noResults': '没有找到匹配内容',
        'search.contextFind': '查找',
        'search.jump': '跳转',
        'search.jumpHint': '跳转到该结果所在轮次并在对话中高亮',
        'search.clearHistory': '清空记忆',
        'search.removeHistory': '删除这条查找记忆',
        'search.historyLabel': '最近查找',
        'search.historyClearedSession': '已清空本会话的查找记忆。',
        'rail.lens': '拖动数字区域定位',
        'rail.bottomHint': '在最新轮次处按住 1.2 秒，查看该轮最末内容',
        'rail.toBottom': '到最新轮次末尾',
        'rail.hint': '拖动直达 · 悬停 0.275 秒预览 · 方向键/翻页键翻查',
        'rail.turn': '第 {turn} 轮',
        'preview.user': '你',
        'preview.agent': 'DSH',
        'preview.noPrompt': '该轮没有文字输入',
        'preview.noResponse': '暂无回复',
        'preview.sound': '滑杆声效：单击自定义，双击静音或开启',
        'preview.pin': '点击开启预览窗口常驻，不自动隐藏',
        'preview.unpin': '点击取消预览窗口常驻，可自动隐藏',
        'preview.move': '拖动此标题栏移动预览窗',
        'preview.smaller': '缩小字号',
        'preview.larger': '放大字号',
        'settings.title': '轮次预览滑杆',
        'settings.position': '吸附方式',
        'settings.auto': '自动',
        'settings.left': '左侧',
        'settings.right': '右侧',
        'settings.sound': '滑杆声效',
        'settings.bg': '浮窗底色',
        'settings.bgInvalid': '请输入 6 位十六进制颜色，如 #757575。',
        'settings.default': '默认',
        'settings.custom': '自定义',
        'settings.muted': '静音',
        'settings.choose': '选择 WAV/MP3',
        'settings.clear': '清除',
        'settings.labels': '对话双方',
        'settings.user': '用户昵称',
        'settings.agent': 'DSH 昵称',
        'settings.marker': '起始浮标',
        'settings.show': '显示',
        'settings.hide': '隐藏',
        'settings.shown': '显示',
        'settings.hidden': '隐藏',
        'settings.memory': '轮次记忆',
        'settings.keep': '保持',
        'settings.clearMemory': '清空',
        'settings.previewPin': '预览常驻',
        'settings.pinReset': '全部重置',
        'settings.pinResetHint': '长按 1.2 秒，将所有会话的预览窗恢复为自动隐藏',
        'settings.pinResetDone': '已重置全部预览窗，恢复自动隐藏',
        'settings.searchHistory': '查找历史',
        'settings.rememberSearch': '记忆',
        'settings.clearSearch': '清空',
        'settings.searchHistoryRememberHint': '记忆最近12次查找',
        'settings.searchHistoryClearHint': '长按1.2秒清空查找记忆',
        'settings.searchHistoryCleared': '已清空全部查找记忆；新的查找不再被记忆。',
        'settings.searchHistoryEnabled': '已开启查找记忆。',
        'settings.remove': '卸载…',
        'settings.removeHint': '会打开「插件」页，请在“轮次预览滑杆”处移除。',
        'settings.close': '关闭',
        'preview.status': '滑杆声效：{sound}\u00A0\u00A0\u00A0起始浮标：{marker}\u00A0\u00A0\u00A0轮次记忆：{memory}',
        'sound.tooBig': '声音文件不能超过 20 KB。',
        'sound.badType': '请选择 .wav 或 .mp3 文件。',
        'sound.duration': '时长超过 2 秒，播放将被截断到 2 秒。',
        'sound.saved': '已保存自定义刻度音。',
        'sound.cleared': '已恢复合成刻度音。',
        'jump.notLoaded': '该轮次尚未加载，请先在对话中向上滚动加载历史。',
        'jump.paging': '正在加载更早的轮次…',
      },
    }

    const CSS = `
.ts-wrap, .ts-tab, .ts-preview, .ts-settings, .ts-toast, .ts-search-history { font-family: -apple-system, "Segoe UI", "PingFang SC", "Microsoft YaHei", system-ui, sans-serif; }
.ts-wrap *, .ts-preview *, .ts-settings *, .ts-search-history * { box-sizing: border-box; }
.ts-wrap { position: fixed; width: 24px; z-index: 38; pointer-events: none; }
.ts-track { position: relative; width: 24px; height: 100%; pointer-events: auto; cursor: ns-resize; touch-action: none; user-select: none; outline: none; }
.ts-track:focus-visible .ts-line { box-shadow: 0 0 0 1px rgba(124,212,255,.75), 0 0 12px rgba(63,169,245,.45); }
.ts-line { position: absolute; left: 50%; top: 0; bottom: 0; width: 1px; transform: translateX(-50%); border-radius: 1px; background: linear-gradient(180deg, rgba(148,163,184,0) 0%, rgba(148,163,184,.55) 10%, rgba(148,163,184,.55) 90%, rgba(148,163,184,0) 100%); }
.ts-end { position: absolute; left: 50%; width: 7px; height: 10px; margin-left: -3.5px; background: linear-gradient(180deg, rgba(148,163,184,.55), rgba(148,163,184,.15)); clip-path: polygon(50% 0, 100% 50%, 50% 100%, 0 50%); opacity: .8; }
.ts-end.top { top: -5px; }
.ts-end.bottom { bottom: -5px; transform: rotate(180deg); }
.ts-tick { position: absolute; left: 50%; height: 2px; transform: translate(-50%, -50%); border-radius: 999px; background: var(--c); opacity: .52; pointer-events: none; box-shadow: 0 0 0 .5px rgba(15,23,42,.22); }
.ts-tick.base { transition: none; }
.ts-tick.hot { height: 3px; border-radius: 999px; opacity: .96; box-shadow: 0 0 5px var(--g); }
.ts-tick.hot.current { height: 4px; opacity: 1; box-shadow: 0 0 7px var(--g); }
.ts-hot { position: absolute; left: 0; top: 0; width: 24px; height: 0; pointer-events: none; will-change: transform; transition: transform .08s cubic-bezier(.2,.8,.2,1); }
.ts-hot.dragging { transition: none; }
.ts-lens { position: absolute; top: 22px; height: 24px; min-width: 26px; padding: 0 7px; display: flex; align-items: center; justify-content: center; border-radius: 13px; background: var(--grad); box-shadow: 0 0 0 1px rgba(255,255,255,.3), 0 0 14px var(--g), 0 6px 14px rgba(0,0,0,.42); z-index: 3; will-change: transform; cursor: grab; user-select: none; -webkit-user-select: none; pointer-events: auto; transition: transform .08s cubic-bezier(.2,.8,.2,1), box-shadow .2s ease; }
.ts-lens::before, .ts-lens::after { content: ''; position: absolute; top: 4px; width: 8px; height: 16px; background: inherit; opacity: .95; }
.ts-lens::before { left: -5px; border-radius: 50% 0 0 50% / 50% 0 0 50%; }
.ts-lens::after { right: -5px; border-radius: 0 50% 50% 0 / 0 50% 50% 0; }
.ts-lens.dragging { cursor: grabbing; transition: box-shadow .2s ease; }
.ts-lens.busy .ts-lens-num { animation: ts-pulse .8s ease-in-out infinite; }
.ts-lens-num { padding: 0 1px; color: #FFFFFF; font: 700 12px/1 ui-monospace, SFMono-Regular, "Cascadia Code", Consolas, monospace; text-align: center; text-shadow: 0 1px 2px rgba(0,0,0,.45); letter-spacing: .3px; font-variant-numeric: tabular-nums; user-select: none; -webkit-user-select: none; pointer-events: none; }
.ts-cap, .ts-gear { position: absolute; left: 50%; width: 22px; height: 22px; margin-left: -11px; border-radius: 50%; border: 1px solid rgba(148,163,184,.3); background: rgba(13,21,35,.8); color: #C9D6E8; font: 600 11px/1 ui-monospace, monospace; display: flex; align-items: center; justify-content: center; cursor: pointer; pointer-events: auto; opacity: .7; transition: opacity .15s ease, color .15s ease, border-color .15s ease, transform .15s ease; z-index: 4; }
.ts-cap { top: 0; }
.ts-gear { bottom: 0; color: #039BE5; font-size: 15px; }
.ts-gear.ts-find-toggle { bottom: auto; top: -27px; padding: 0; }
.ts-gear.on { opacity: 1; color: #7CD4FF; border-color: rgba(124,212,255,.7); }
.ts-find-icon { display: block; width: 13px; height: 13px; }
.ts-gear.ts-find-toggle .ts-find-icon { flex: none; width: 16px; height: 16px; }
.ts-bottom { position: absolute; left: 50%; bottom: 24px; width: 18px; height: 18px; margin-left: -9px; border-radius: 50%; border: 1px solid rgba(148,163,184,.3); background: rgba(13,21,35,.8); color: #7CD4FF; font: 700 11px/1 ui-monospace, monospace; display: flex; align-items: center; justify-content: center; cursor: pointer; pointer-events: auto; opacity: .75; z-index: 4; transition: opacity .15s ease, color .15s ease, border-color .15s ease, transform .15s ease; }
.ts-cap:hover, .ts-gear:hover, .ts-bottom:hover { opacity: 1; color: #fff; border-color: rgba(124,212,255,.7); transform: scale(1.08); }
.ts-cap.busy { animation: ts-pulse .8s ease-in-out infinite; color: #7CD4FF; border-color: #3FA9F5; }
.ts-tab { position: fixed; width: 22px; height: 38px; z-index: 38; border: 1px solid rgba(124,212,255,.35); background: rgba(13,21,35,.82); color: #7CD4FF; font: 700 12px/1 ui-monospace, monospace; display: flex; align-items: center; justify-content: center; cursor: pointer; box-shadow: 0 6px 18px rgba(0,0,0,.4), 0 0 14px rgba(63,169,245,.14); transition: background .15s ease, color .15s ease, transform .15s ease; }
.ts-tab:hover { background: rgba(24,40,64,.94); color: #fff; transform: translateY(-50%) scale(1.06); }
.ts-preview { position: fixed; width: 320px; height: 188px; z-index: 42; overflow: hidden; border-radius: 14px; color: var(--pv-ink); background: var(--pv-bg); border: 1px solid var(--pv-border); box-shadow: 0 16px 40px rgba(0,0,0,.38); contain: layout paint; animation: ts-fade .12s ease-out; }
.ts-preview::before { content: ''; position: absolute; inset: 0; pointer-events: none; background-image: linear-gradient(var(--pv-grid) 1px, transparent 1px), linear-gradient(90deg, var(--pv-grid) 1px, transparent 1px); background-size: 18px 18px; mask-image: linear-gradient(180deg, rgba(0,0,0,.7), transparent 72%); }
.ts-preview::after { content: ''; position: absolute; left: 0; right: 0; top: 0; height: 2px; background: linear-gradient(90deg, transparent, var(--c), transparent); opacity: .9; }
.ts-pv-head { position: relative; z-index: 1; display: flex; align-items: center; gap: 7px; height: 32px; padding: 0 8px 0 11px; border-bottom: 1px solid var(--pv-border); background: var(--pv-head); cursor: grab; user-select: none; -webkit-user-select: none; }
.ts-pv-head.dragging { cursor: grabbing; }
.ts-pv-dot { width: 7px; height: 7px; border-radius: 50%; background: var(--c); box-shadow: 0 0 9px var(--g); }
.ts-pv-title { flex: 1 1 auto; max-width: 110px; min-width: 0; overflow: hidden; text-overflow: ellipsis; font-size: 11px; font-weight: 800; letter-spacing: .06em; color: var(--pv-ink); white-space: nowrap; }
.ts-pv-pin { flex: none; width: 20px; height: 22px; margin-right: 5px; padding: 0; border: 0; background: transparent; display: flex; align-items: center; justify-content: center; cursor: pointer; opacity: .9; transition: opacity .13s ease, transform .13s ease; }
.ts-pv-pin:hover { opacity: 1; transform: scale(1.06); }
.ts-pv-pin-img { height: 21px; width: auto; display: block; filter: drop-shadow(0 1px 1px rgba(0,0,0,.22)); }
.ts-pv-tools { margin-left: auto; display: flex; align-items: center; gap: 3px; }
.ts-pv-btn { width: 20px; height: 20px; border-radius: 6px; border: 1px solid var(--pv-border); background: rgba(128,128,128,.22); color: var(--pv-ink); font: 700 10px/1 ui-monospace, monospace; display: flex; align-items: center; justify-content: center; cursor: pointer; transition: background .13s ease, border-color .13s ease; }
.ts-pv-btn:hover { background: rgba(128,128,128,.34); border-color: var(--c); }
.ts-pv-btn:disabled { opacity: .3; cursor: default; }
.ts-pv-btn:disabled:hover { background: rgba(128,128,128,.22); border-color: var(--pv-border); }
.ts-pv-btn.on { opacity: 1; border-color: var(--c); background: rgba(63,169,245,.24); box-shadow: inset 0 0 0 1px var(--c); }
.ts-pv-btn.ts-pv-find, .ts-pv-btn.ts-pv-step { padding: 0; }
.ts-pv-btn.ts-pv-step { font-size: 9px; }
.ts-pv-btn.ts-pv-step:not(:disabled):hover { color: #039BE5; }
.ts-pv-tools .ts-pv-btn.ts-pv-minus { margin-left: 9px; }
.ts-pv-btn.sound { font-size: 13px; font-weight: 400; }
.ts-pv-btn.sound.muted { opacity: .5; text-decoration: line-through; }
.ts-pv-size { min-width: 20px; text-align: center; font: 700 9px/1 ui-monospace, monospace; color: var(--pv-muted); font-variant-numeric: tabular-nums; }
.ts-pv-body { position: relative; z-index: 1; height: 130px; padding: 7px 12px 9px; display: flex; flex-direction: column; gap: 5px; }
.ts-pv-section { flex: 1; min-height: 0; overflow: hidden; padding-left: 8px; border-left: 2px solid var(--who); }
.ts-pv-who { display: flex; align-items: baseline; gap: 4px; min-width: 0; font-size: 10px; font-weight: 800; letter-spacing: .05em; color: var(--who); line-height: 1.2; white-space: nowrap; }
.ts-pv-name { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ts-pv-date { flex: none; font-size: 9px; font-weight: 500; letter-spacing: 0; color: var(--pv-muted); opacity: .85; }
.ts-pv-text { margin: 1px 0 0; font-weight: 650; line-height: 1.38; color: var(--pv-ink); white-space: pre-wrap; word-break: break-word; overflow: hidden; max-height: calc(100% - 14px); }
.ts-pv-text.placeholder { color: var(--pv-muted); font-weight: 500; font-style: italic; }
.ts-preview.ts-search-card { display: flex; flex-direction: column; width: 320px; }
.ts-preview.ts-search-card .ts-pv-head, .ts-preview.ts-search-card .ts-pv-foot { flex: none; }
.ts-search-body { position: relative; z-index: 1; flex: 1 1 auto; min-height: 0; padding: 7px 12px 8px; display: flex; flex-direction: column; gap: 5px; overflow: hidden; }
.ts-sr-input { flex: none; width: 100%; height: 26px; padding: 0 8px; border-radius: 7px; border: 1px solid var(--pv-border); background: var(--pv-head); color: var(--pv-ink); font-family: inherit; font-size: 11px; font-weight: 600; line-height: 1.2; outline: none; }
.ts-sr-input::placeholder { color: var(--pv-muted); opacity: .82; font-weight: 500; }
.ts-sr-input:focus { border-color: var(--c); box-shadow: 0 0 0 2px rgba(63,169,245,.17); }
.ts-sr-bar { flex: none; display: flex; align-items: center; gap: 6px; min-height: 20px; }
.ts-sr-modes { flex: none; display: flex; border: 1px solid var(--pv-border); border-radius: 6px; overflow: hidden; }
.ts-sr-modes button { height: 19px; padding: 0 8px; border: 0; background: transparent; color: var(--pv-muted); font-family: inherit; font-size: 9px; font-weight: 600; line-height: 1; cursor: pointer; }
.ts-sr-modes button + button { border-left: 1px solid var(--pv-border); }
.ts-sr-modes button.on { color: var(--pv-ink); background: rgba(63,169,245,.24); box-shadow: inset 0 0 0 1px var(--c); }
.ts-sr-jump { flex: none; height: 21px; padding: 0 8px; border-radius: 6px; border: 1px solid var(--pv-border); background: rgba(63,169,245,.2); color: var(--pv-ink); font-family: inherit; font-size: 10px; font-weight: 650; line-height: 1; cursor: pointer; transition: background .13s ease, border-color .13s ease; }
.ts-sr-jump:hover:not(:disabled) { background: rgba(63,169,245,.32); border-color: var(--c); }
.ts-sr-jump:disabled { opacity: .32; cursor: default; }
.ts-sr-count { margin-left: auto; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font: 600 9px/1 ui-monospace, SFMono-Regular, Consolas, monospace; color: var(--pv-muted); font-variant-numeric: tabular-nums; }
.ts-sr-result { flex: 1 1 auto; min-height: 0; overflow: hidden; }
.ts-sr-section { height: 100%; }
.ts-sr-text { margin: 1px 0 0; font-weight: 650; line-height: 1.38; color: var(--pv-ink); white-space: pre-wrap; word-break: break-word; overflow: hidden; display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 6; }
.ts-search-mark { padding: 0 1px; border-radius: 2px; background: #FFD54F; color: #1F1600; box-shadow: 0 0 0 1px rgba(255,213,79,.38); font-weight: 750; }
.ts-sr-empty { margin: 0; padding: 8px 2px 0; color: var(--pv-muted); font-size: 11px; line-height: 1.5; font-weight: 500; }
.ts-search-history { position: fixed; z-index: 46; max-height: 280px; overflow: auto; padding: 5px; border-radius: 10px; border: 1px solid var(--pv-border); background: var(--pv-bg); color: var(--pv-ink); box-shadow: 0 12px 34px rgba(0,0,0,.42); animation: ts-pop .12s ease-out; }
.ts-history-row { display: flex; align-items: center; gap: 2px; height: 29px; }
.ts-history-item { flex: 1 1 auto; min-width: 0; height: 29px; padding: 0 8px; border: 0; border-radius: 6px; background: transparent; color: var(--pv-ink); font-family: inherit; font-size: 11px; font-weight: 500; line-height: 29px; text-align: left; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; cursor: pointer; }
.ts-history-item:hover, .ts-history-item:focus-visible { background: rgba(128,128,128,.24); outline: none; }
.ts-history-delete { flex: none; width: 24px; height: 24px; padding: 0; border: 0; border-radius: 6px; background: transparent; color: var(--pv-muted); opacity: .5; font-family: inherit; font-size: 15px; font-weight: 500; line-height: 1; display: flex; align-items: center; justify-content: center; cursor: pointer; transition: color .12s ease, opacity .12s ease, background .12s ease; }
.ts-history-delete:hover, .ts-history-delete:focus-visible { color: var(--pv-danger, #FF6B7A); opacity: 1; background: rgba(229,72,77,.14); outline: none; }
.ts-history-clear { display: block; width: 100%; height: 30px; margin-top: 4px; padding: 0 8px; border: 0; border-top: 1px solid var(--pv-border); border-radius: 0 0 6px 6px; background: transparent; color: var(--pv-danger, #FF6B7A); font-family: inherit; font-size: 11px; font-weight: 750; line-height: 30px; text-align: left; cursor: pointer; }
.ts-history-clear:hover, .ts-history-clear:focus-visible { background: rgba(229,72,77,.14); outline: none; }
.ts-pv-foot { position: relative; z-index: 1; height: 24px; display: flex; align-items: center; justify-content: center; gap: 6px; padding: 0 10px; border-top: 1px solid var(--pv-border); font: 500 10px/1 ui-monospace, SFMono-Regular, Consolas, monospace; color: var(--pv-muted); letter-spacing: .01em; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.ts-mark { position: fixed; width: 4px; height: 4px; border-radius: 50%; pointer-events: none; z-index: 37; box-shadow: 0 0 0 1px rgba(0,0,0,.16), 0 0 4px var(--g); }
.ts-settings { position: fixed; width: 252px; z-index: 43; padding: 11px 12px 10px; border-radius: 13px; color: #E6EEFB; background: linear-gradient(160deg, rgba(14,23,39,.985), rgba(8,14,25,.985)); border: 1px solid rgba(148,163,184,.28); box-shadow: 0 20px 54px rgba(0,0,0,.55), inset 0 1px 0 rgba(255,255,255,.06); backdrop-filter: blur(14px); contain: layout paint; animation: ts-pop .14s ease-out; }
.ts-set-head { display: flex; align-items: center; gap: 6px; font-size: 10px; font-weight: 800; letter-spacing: .04em; color: #DCE9FA; }
.ts-set-title { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ts-set-gear { color: #039BE5; font-size: 12px; line-height: 1; }
.ts-set-close { margin-left: auto; width: 20px; height: 20px; border-radius: 5px; border: 1px solid rgba(148,163,184,.2); background: transparent; color: #9FB3CC; cursor: pointer; font: 700 10px/1 ui-monospace, monospace; }
.ts-set-close:hover { color: #fff; border-color: rgba(124,212,255,.6); }
.ts-set-row { display: flex; align-items: center; gap: 6px; margin-top: 7px; }
.ts-set-label { width: 56px; flex: none; font-size: 10px; font-weight: 600; color: #A9BCD4; }
.ts-seg { display: flex; flex: 1; border: 1px solid rgba(148,163,184,.2); border-radius: 7px; overflow: hidden; }
.ts-seg button { flex: 1; height: 24px; border: 0; background: transparent; color: #A9BCD4; font: 600 10px/1 inherit; cursor: pointer; transition: all .12s ease; }
.ts-seg button + button { border-left: 1px solid rgba(148,163,184,.16); }
.ts-seg button.on { background: rgba(3,155,229,.22); color: #EAF7FF; box-shadow: inset 0 0 0 1px rgba(3,155,229,.65); }
.ts-seg button.armed { background: #98FF98; border-color: #039BE5; color: #123B12; box-shadow: 0 0 0 1px rgba(3,155,229,.55), 0 0 14px rgba(3,155,229,.28); }
.ts-switch { flex: 1; height: 24px; border-radius: 7px; border: 1px solid rgba(148,163,184,.22); background: rgba(20,32,50,.65); color: #A9BCD4; font: 600 10px/1 inherit; cursor: pointer; }
.ts-switch.on { background: rgba(95,191,138,.16); color: #B9F0D2; border-color: rgba(139,232,186,.4); }
.ts-steps { flex: 1; display: flex; align-items: center; gap: 4px; }
.ts-steps button { width: 24px; height: 24px; border-radius: 6px; border: 1px solid rgba(148,163,184,.22); background: rgba(20,32,50,.7); color: #D7E5F5; font: 700 10px/1 ui-monospace, monospace; cursor: pointer; }
.ts-steps button:hover { border-color: rgba(124,212,255,.55); color: #fff; }
.ts-steps span { min-width: 28px; text-align: center; font: 700 10px/1 ui-monospace, monospace; color: #BFD2E8; font-variant-numeric: tabular-nums; }
.ts-text { flex: 1; height: 24px; min-width: 0; padding: 0 7px; border-radius: 6px; border: 1px solid rgba(148,163,184,.22); background: rgba(9,16,28,.75); color: #E6EEFB; font: 500 10px/1 inherit; outline: none; }
.ts-text.ts-speaker { font-weight: 650; }
.ts-text.ts-speaker::placeholder { color: var(--who); opacity: .72; }
.ts-text:focus { border-color: rgba(124,212,255,.6); box-shadow: 0 0 0 2px rgba(63,169,245,.13); }
.ts-color { flex: none; width: 24px; height: 24px; padding: 1px; border-radius: 6px; border: 1px solid rgba(148,163,184,.24); background: rgba(9,16,28,.75); cursor: pointer; }
.ts-file { flex: 1; min-width: 0; font-size: 10px; color: #8FA6C2; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ts-settings .ts-pv-btn { width: 22px; height: 22px; font-size: 10px; }
.ts-reset { flex: 1; height: 28px; padding: 0 14px; border-radius: 999px; border: 1px solid rgba(148,163,184,.22); background: rgba(20,32,50,.65); color: #C9D6E8; font: 600 10px/1 inherit; letter-spacing: .02em; display: flex; align-items: center; justify-content: center; cursor: pointer; user-select: none; -webkit-user-select: none; touch-action: manipulation; transition: background .13s ease, color .13s ease, border-color .13s ease; }
.ts-reset:hover { background: rgba(63,169,245,.14); border-color: rgba(124,212,255,.4); color: #E6F4FF; }
.ts-reset.armed { background: #98FF98; border-color: #039BE5; color: #123B12; box-shadow: 0 0 0 1px rgba(3,155,229,.55), 0 0 14px rgba(3,155,229,.28); }
.ts-remove { width: 100%; height: 26px; margin-top: 12px; border-radius: 7px; border: 1px solid rgba(255,107,122,.32); background: rgba(178,58,76,.12); color: #FFA9B4; font: 600 10px/1 inherit; cursor: pointer; }
.ts-remove:hover { background: rgba(178,58,76,.22); color: #FFD0D5; }
.ts-toast { position: fixed; z-index: 44; max-width: 268px; padding: 7px 11px; border-radius: 9px; border: 1px solid rgba(124,212,255,.3); background: rgba(9,16,28,.94); color: #DCE9FA; font-size: 10px; line-height: 1.4; box-shadow: 0 12px 34px rgba(0,0,0,.5); animation: ts-pop .16s ease; }
.ts-hidden-input { display: none; }
@keyframes ts-pop { from { opacity: 0; transform: translateY(4px) scale(.985); } to { opacity: 1; transform: none; } }
@keyframes ts-fade { from { opacity: 0; } to { opacity: 1; } }
@keyframes ts-pulse { 0%, 100% { opacity: .55; } 50% { opacity: 1; } }
.ts-page-hl-layer { position: absolute; inset: 0; z-index: 4; overflow: visible; pointer-events: none; }
.ts-page-hl-mark { position: absolute; display: block; border-radius: 2px; background: rgba(255,213,79,.44); box-shadow: 0 0 0 1px rgba(255,196,0,.16); pointer-events: none; }
@media (prefers-reduced-motion: reduce) { .ts-lens, .ts-hot, .ts-tick, .ts-preview, .ts-settings, .ts-toast { transition: none; animation: none; } }
`

    function clamp(value, min, max) {
      return Math.min(max, Math.max(min, value))
    }

    function formatLocalDate(ms) {
      if (!Number.isFinite(ms)) return ''
      const date = new Date(ms)
      if (Number.isNaN(date.getTime())) return ''
      const month = String(date.getMonth() + 1).padStart(2, '0')
      const day = String(date.getDate()).padStart(2, '0')
      return `${date.getFullYear()}-${month}-${day}`
    }

    function formatLocalDateTime(ms) {
      if (!Number.isFinite(ms)) return ''
      const date = new Date(ms)
      if (Number.isNaN(date.getTime())) return ''
      const hours = String(date.getHours()).padStart(2, '0')
      const minutes = String(date.getMinutes()).padStart(2, '0')
      return `${formatLocalDate(ms)} ${hours}:${minutes}`
    }

    // --- session search helpers (pure; no React or DOM dependencies) ---
    function searchNormalizeText(raw) {
      let text = ''
      const spans = []
      let pendingSpace = null
      let pos = 0
      for (const ch of String(raw ?? '')) {
        const start = pos
        pos += ch.length
        if (/\s/u.test(ch)) {
          if (pendingSpace === null) pendingSpace = { start, end: pos }
          else pendingSpace.end = pos
          continue
        }
        if (pendingSpace !== null && text !== '') {
          text += ' '
          spans.push({ start: pendingSpace.start, end: pendingSpace.end })
        }
        pendingSpace = null
        const lower = ch.toLowerCase()
        for (let index = 0; index < lower.length; index += 1) {
          text += lower[index]
          spans.push({ start, end: pos })
        }
      }
      return { text, spans }
    }

    function searchMergeRanges(ranges) {
      const sorted = ranges
        .filter(range => range !== null && range !== undefined && Number.isFinite(range.start) && Number.isFinite(range.end) && range.end > range.start)
        .sort((left, right) => left.start - right.start || left.end - right.end)
      const merged = []
      for (const range of sorted) {
        const last = merged.at(-1)
        if (last !== undefined && range.start <= last.end) last.end = Math.max(last.end, range.end)
        else merged.push({ start: range.start, end: range.end })
      }
      return merged
    }

    function searchTextFromBlocks(blocks, speaker) {
      if (typeof blocks === 'string') return blocks.replace(/\r\n?/g, '\n')
      if (!Array.isArray(blocks)) return ''
      const parts = []
      for (const block of blocks) {
        if (typeof block === 'string') {
          if (block !== '') parts.push(block)
          continue
        }
        if (block === null || typeof block !== 'object') continue
        const wanted = speaker === 'agent' ? block.kind === 'text' : block.type === 'text'
        if (wanted && typeof block.text === 'string' && block.text !== '') parts.push(block.text)
      }
      return parts.join('\n').replace(/\r\n?/g, '\n')
    }

    function collectSearchMessages(snapshot) {
      const store = snapshot && snapshot.nodes
      if (store === null || store === undefined || typeof store.values !== 'function') return []
      let nodes
      try {
        nodes = store.values()
      } catch {
        return []
      }
      if (!Array.isArray(nodes)) return []
      const messages = []
      for (let index = 0; index < nodes.length; index += 1) {
        const node = nodes[index]
        const data = node && node.data
        if (node === null || node === undefined || data === null || data === undefined) continue
        let speaker
        let turn
        let blocks
        if (node.kind === 'user' || node.kind === 'steering') {
          speaker = 'user'
          turn = node.location && node.location.turn ? node.location.turn.turn : undefined
          blocks = data.content
        } else if (node.kind === 'assistant-step') {
          speaker = 'agent'
          turn = data.turn
          blocks = data.blocks
        } else {
          continue
        }
        if (!Number.isSafeInteger(turn) || turn < 1) continue
        const text = searchTextFromBlocks(blocks, speaker)
        if (text.trim() === '') continue
        const seq = Number.isFinite(node.anchorSeq)
          ? node.anchorSeq
          : Number.isFinite(data.seq) ? data.seq : index
        const time = Number.isFinite(data.time)
          ? data.time
          : Number.isFinite(node.time) ? node.time : NaN
        messages.push({
          id: String(node.key ?? node.id ?? index),
          turn,
          speaker,
          seq,
          time,
          text,
        })
      }
      messages.sort((left, right) => right.turn - left.turn || right.seq - left.seq || left.id.localeCompare(right.id))
      return messages
    }

    function searchMatchesInMessage(raw, query, mode) {
      const view = searchNormalizeText(raw)
      const needle = searchNormalizeText(query)
      if (needle.text === '') return []
      const found = []
      if (mode === 'fuzzy') {
        const compact = needle.text.replace(/ /g, '')
        if (compact === '') return []
        let from = 0
        while (from < view.text.length) {
          const matched = []
          let cursor = from
          let complete = true
          for (const ch of compact) {
            const at = view.text.indexOf(ch, cursor)
            if (at < 0) {
              complete = false
              break
            }
            matched.push(view.spans[at])
            cursor = at + ch.length
          }
          if (!complete) break
          const merged = searchMergeRanges(matched)
          if (merged.length === 0) break
          found.push(merged)
          from = cursor
        }
        return found
      }
      let from = 0
      while (needle.text !== '') {
        const at = view.text.indexOf(needle.text, from)
        if (at < 0) break
        const first = view.spans[at]
        const last = view.spans[at + needle.text.length - 1]
        found.push([{ start: first.start, end: last.end }])
        from = at + Math.max(1, needle.text.length)
      }
      return found
    }

    function searchFindResults(messages, query, mode) {
      if (searchNormalizeText(query).text === '') return []
      const results = []
      for (const message of messages) {
        const matches = searchMatchesInMessage(message.text, query, mode)
        for (let index = 0; index < matches.length; index += 1) {
          const marks = matches[index]
          if (marks.length === 0) continue
          results.push({
            ...message,
            id: `${message.id}:${index}`,
            marks,
            matchStart: marks[0].start,
            matchEnd: marks[marks.length - 1].end,
          })
        }
      }
      return results
    }

    function searchCharWeight(ch) {
      const cp = ch.codePointAt(0) ?? 0
      if (cp >= 0x2E80 || cp >= 0x1F000) return 1.0
      if (/\s/u.test(ch)) return 0.34
      return 0.56
    }

    function searchBuildSnippet(raw, marks) {
      const text = String(raw ?? '')
      const valid = searchMergeRanges(marks)
      if (valid.length === 0) return { text: '', marks: [] }
      const anchorStart = valid[0].start
      const anchorEnd = valid[valid.length - 1].end

      let start = anchorStart
      let beforeUnits = 0
      let beforeBreaks = 0
      let cursor = anchorStart
      while (cursor > 0) {
        let prev = cursor - 1
        if (prev > 0 && text.charCodeAt(prev) >= 0xDC00 && text.charCodeAt(prev) <= 0xDFFF
          && text.charCodeAt(prev - 1) >= 0xD800 && text.charCodeAt(prev - 1) <= 0xDBFF) prev -= 1
        const ch = text.slice(prev, cursor)
        if (ch === '\n') {
          if (beforeBreaks >= 2) break
          beforeBreaks += 1
        } else {
          const weight = searchCharWeight(ch)
          if (beforeUnits > 0 && beforeUnits + weight > SEARCH_LINE_UNITS * 2) break
          beforeUnits += weight
        }
        cursor = prev
        start = cursor
      }

      let end = anchorEnd
      let afterUnits = 0
      let afterBreaks = 0
      cursor = anchorEnd
      while (cursor < text.length) {
        const ch = String.fromCodePoint(text.codePointAt(cursor))
        if (ch === '\n') {
          if (afterBreaks >= 3) break
          afterBreaks += 1
        } else {
          const weight = searchCharWeight(ch)
          if (afterUnits > 0 && afterUnits + weight > SEARCH_LINE_UNITS * 3) break
          afterUnits += weight
        }
        cursor += ch.length
        end = cursor
      }

      const prefix = start > 0 ? '… ' : ''
      const suffix = end < text.length ? ' …' : ''
      const shifted = []
      for (const mark of valid) {
        const left = Math.max(mark.start, start)
        const right = Math.min(mark.end, end)
        if (right <= left) continue
        shifted.push({ start: prefix.length + left - start, end: prefix.length + right - start })
      }
      return {
        text: `${prefix}${text.slice(start, end)}${suffix}`,
        marks: searchMergeRanges(shifted),
      }
    }
    // --- end session search helpers ---

    function SearchIcon({ size = 13 }) {
      return h('svg', {
        className: 'ts-find-icon',
        viewBox: '0 0 20 20',
        width: size,
        height: size,
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: 2.05,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        focusable: false,
        'aria-hidden': true,
      },
      h('circle', { cx: 8.3, cy: 8.3, r: 6 }),
      h('path', { d: 'M12.6 12.6L17.6 17.6' }),
      )
    }

    function searchHighlightedNodes(text, marks) {
      const nodes = []
      let cursor = 0
      for (let index = 0; index < marks.length; index += 1) {
        const mark = marks[index]
        const start = Math.max(cursor, Math.min(text.length, mark.start))
        const end = Math.max(start, Math.min(text.length, mark.end))
        if (start > cursor) nodes.push(text.slice(cursor, start))
        if (end > start) nodes.push(h('mark', { key: `search-mark-${index}`, className: 'ts-search-mark' }, text.slice(start, end)))
        cursor = end
      }
      if (cursor < text.length) nodes.push(text.slice(cursor))
      return nodes
    }

    function collectSearchRanges(content, query, mode) {
      if (content === null || content === undefined || searchNormalizeText(query).text === '') return []
      const ranges = []
      for (const row of content.querySelectorAll('[data-chat-turn]')) {
        if (!(row instanceof Element)) continue
        const kind = row.getAttribute('data-chat-flow-kind')
        if (kind !== 'user' && kind !== 'steering' && kind !== 'assistant-step') continue
        if (row.hasAttribute('hidden') || row.hasAttribute('data-turn-process-hidden')) continue
        if (row.getClientRects().length === 0) continue
        const segments = []
        let raw = ''
        const walker = document.createTreeWalker(row, NodeFilter.SHOW_TEXT, {
          acceptNode(node) {
            if (node.nodeValue === null || node.nodeValue === '') return NodeFilter.FILTER_REJECT
            const parent = node.parentElement
            if (parent === null) return NodeFilter.FILTER_REJECT
            if (parent.closest('button, [role="button"], [aria-hidden="true"], script, style, textarea, input, select, option') !== null) {
              return NodeFilter.FILTER_REJECT
            }
            if (parent.closest('[hidden], [data-turn-process-hidden]') !== null) return NodeFilter.FILTER_REJECT
            return NodeFilter.FILTER_ACCEPT
          },
        })
        while (walker.nextNode()) {
          const node = walker.currentNode
          const value = node.nodeValue ?? ''
          if (value === '') continue
          segments.push({ start: raw.length, end: raw.length + value.length, node })
          raw += value
        }
        if (raw === '') continue
        for (const marks of searchMatchesInMessage(raw, query, mode)) {
          for (const mark of marks) {
            for (const segment of segments) {
              const from = Math.max(mark.start, segment.start)
              const to = Math.min(mark.end, segment.end)
              if (to <= from) continue
              const range = document.createRange()
              range.setStart(segment.node, from - segment.start)
              range.setEnd(segment.node, to - segment.start)
              ranges.push(range)
            }
          }
        }
      }
      return ranges
    }

    function sleep(ms) {
      return new Promise(resolve => setTimeout(resolve, ms))
    }

    function waitForScrollSettle(element, maxMs = 1200) {
      return new Promise(resolve => {
        const start = performance.now()
        let last = element.scrollTop
        let stable = performance.now()
        const tick = () => {
          const now = performance.now()
          if (element.scrollTop !== last) {
            last = element.scrollTop
            stable = now
          }
          if (now - stable >= 120 || now - start >= maxMs) {
            resolve()
            return
          }
          requestAnimationFrame(tick)
        }
        requestAnimationFrame(tick)
      })
    }

    function loadSettings() {
      const base = {
        side: 'auto',
        enabled: true,
        fontSize: FONT_DEFAULT,
        sound: 'tick',
        customSound: null,
        userLabel: '',
        agentLabel: '',
        previewBg: '#757575',
        previewPos: null,
        startMarker: 'show',
        turnMemory: 'clear',
        searchHistory: 'remember',
        previewPins: {},
      }
      try {
        const raw = localStorage.getItem(SETTINGS_KEY)
        if (!raw) return base
        const value = JSON.parse(raw)
        if (value === null || typeof value !== 'object') return base
        if (value.side === 'auto' || value.side === 'left' || value.side === 'right') base.side = value.side
        if (typeof value.enabled === 'boolean') base.enabled = value.enabled
        if (Number.isFinite(value.fontSize)) base.fontSize = clamp(Math.round(value.fontSize), FONT_MIN, FONT_MAX)
        if (value.sound === 'tick' || value.sound === 'custom' || value.sound === 'muted') base.sound = value.sound
        if (typeof value.userLabel === 'string') base.userLabel = value.userLabel.slice(0, 16)
        if (typeof value.agentLabel === 'string') base.agentLabel = value.agentLabel.slice(0, 16)
        if (typeof value.previewBg === 'string' && HEX_COLOR.test(value.previewBg)) base.previewBg = value.previewBg.toLowerCase()
        if (value.startMarker === 'show' || value.startMarker === 'hide') base.startMarker = value.startMarker
        if (value.turnMemory === 'keep' || value.turnMemory === 'clear') base.turnMemory = value.turnMemory
        if (value.searchHistory === 'remember' || value.searchHistory === 'clear') base.searchHistory = value.searchHistory
        if (value.previewPins !== null && typeof value.previewPins === 'object' && !Array.isArray(value.previewPins)) {
          const pins = {}
          for (const [key, pin] of Object.entries(value.previewPins)) {
            if (key !== '' && typeof pin === 'boolean') pins[key] = pin
          }
          base.previewPins = pins
        }
        if (value.previewPos !== null && typeof value.previewPos === 'object'
          && Number.isFinite(value.previewPos.x) && Number.isFinite(value.previewPos.y)) {
          base.previewPos = { x: Math.round(value.previewPos.x), y: Math.round(value.previewPos.y) }
        }
        const sound = value.customSound
        if (sound !== null && typeof sound === 'object'
          && typeof sound.dataUrl === 'string' && sound.dataUrl.startsWith('data:audio')
          && typeof sound.name === 'string') {
          base.customSound = {
            name: sound.name,
            type: typeof sound.type === 'string' ? sound.type : '',
            size: Number.isFinite(sound.size) ? sound.size : 0,
            duration: Number.isFinite(sound.duration) ? sound.duration : 0,
            dataUrl: sound.dataUrl,
          }
        }
        return base
      } catch {
        return base
      }
    }

    function createSettingsStore() {
      let value = loadSettings()
      const listeners = new Set()
      return {
        get() { return value },
        set(patch) {
          value = { ...value, ...patch }
          try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(value)) } catch { /* private mode */ }
          for (const listener of [...listeners]) listener()
        },
        subscribe(listener) {
          listeners.add(listener)
          return () => { listeners.delete(listener) }
        },
      }
    }

    function loadTurnMemory() {
      try {
        const raw = localStorage.getItem(TURN_MEMORY_KEY)
        if (!raw) return {}
        const value = JSON.parse(raw)
        if (value === null || typeof value !== 'object' || Array.isArray(value)) return {}
        const map = {}
        for (const [key, turn] of Object.entries(value)) {
          if (key !== '' && Number.isSafeInteger(turn) && turn >= 1) map[key] = turn
        }
        return map
      } catch {
        return {}
      }
    }

    function persistTurnMemory(map) {
      try {
        if (Object.keys(map).length === 0) localStorage.removeItem(TURN_MEMORY_KEY)
        else localStorage.setItem(TURN_MEMORY_KEY, JSON.stringify(map))
      } catch {
        // Storage is optional; the in-memory map still serves this page.
      }
    }

    const turnMemoryStore = {
      map: loadTurnMemory(),
      timer: 0,
      flush() {
        if (this.timer !== 0) {
          clearTimeout(this.timer)
          this.timer = 0
        }
        persistTurnMemory(this.map)
      },
      remember(sessionId, turn) {
        const key = String(sessionId)
        if (this.map[key] === turn) return
        this.map[key] = turn
        if (this.timer !== 0) clearTimeout(this.timer)
        this.timer = setTimeout(() => {
          this.timer = 0
          persistTurnMemory(this.map)
        }, 250)
      },
      clear() {
        if (this.timer !== 0) {
          clearTimeout(this.timer)
          this.timer = 0
        }
        this.map = {}
        persistTurnMemory(this.map)
      },
    }

    // --- search history store (per conversation, newest first, deduplicated) ---
    function searchHistoryDisplay(raw) {
      return String(raw ?? '').replace(/\s+/g, ' ').trim()
    }

    function loadSearchHistory() {
      try {
        const raw = localStorage.getItem(SEARCH_HISTORY_KEY)
        if (!raw) return {}
        const value = JSON.parse(raw)
        if (value === null || typeof value !== 'object' || Array.isArray(value)) return {}
        const map = {}
        for (const [key, list] of Object.entries(value)) {
          if (key === '' || !Array.isArray(list)) continue
          const cleaned = []
          for (const item of list) {
            if (typeof item !== 'string') continue
            const display = searchHistoryDisplay(item)
            if (display === '') continue
            const normalized = searchNormalizeText(display).text
            if (normalized === '' || cleaned.some(existing => searchNormalizeText(existing).text === normalized)) continue
            cleaned.push(display)
            if (cleaned.length >= MAX_SEARCH_HISTORY) break
          }
          if (cleaned.length > 0) map[key] = cleaned
        }
        return map
      } catch {
        return {}
      }
    }

    function persistSearchHistory(map) {
      try {
        if (Object.keys(map).length === 0) localStorage.removeItem(SEARCH_HISTORY_KEY)
        else localStorage.setItem(SEARCH_HISTORY_KEY, JSON.stringify(map))
      } catch {
        // Storage is optional; the in-memory history still serves this page.
      }
    }

    const searchHistoryStore = {
      map: loadSearchHistory(),
      list(sessionId) {
        return this.map[String(sessionId)] ?? []
      },
      remember(sessionId, raw) {
        const display = searchHistoryDisplay(raw)
        if (display === '') return false
        const normalized = searchNormalizeText(display).text
        if (normalized === '') return false
        const key = String(sessionId)
        const current = this.list(key)
        const next = [display, ...current.filter(item => searchNormalizeText(item).text !== normalized)]
          .slice(0, MAX_SEARCH_HISTORY)
        if (next.length === current.length && next.every((item, index) => item === current[index])) return false
        this.map[key] = next
        persistSearchHistory(this.map)
        return true
      },
      remove(sessionId, raw) {
        const key = String(sessionId)
        const normalized = searchNormalizeText(raw).text
        const current = this.list(key)
        if (normalized === '' || current.length === 0) return false
        const next = current.filter(item => searchNormalizeText(item).text !== normalized)
        if (next.length === current.length) return false
        if (next.length === 0) delete this.map[key]
        else this.map[key] = next
        persistSearchHistory(this.map)
        return true
      },
      clearSession(sessionId) {
        const key = String(sessionId)
        if (!Object.prototype.hasOwnProperty.call(this.map, key)) return false
        delete this.map[key]
        persistSearchHistory(this.map)
        return true
      },
      clearAll() {
        if (Object.keys(this.map).length === 0) return false
        this.map = {}
        persistSearchHistory(this.map)
        return true
      },
    }
    // --- end search history store ---

    /** Widest conversation surface wins the single floating rail. */
    const surfaceState = { primary: null, listeners: new Set(), seats: new Map() }
    function surfaceSubscribe(listener) {
      surfaceState.listeners.add(listener)
      return () => { surfaceState.listeners.delete(listener) }
    }
    function surfaceSnapshot() {
      return surfaceState.primary
    }
    function recomputePrimary() {
      let best = null
      for (const [id, element] of surfaceState.seats) {
        if (!element.isConnected) continue
        const width = element.getBoundingClientRect().width
        if (best === null || width > best.width) best = { id, width }
      }
      const next = best === null ? null : best.id
      if (next === surfaceState.primary) return
      surfaceState.primary = next
      for (const listener of [...surfaceState.listeners]) listener()
    }
    function registerSurface(id, element) {
      surfaceState.seats.set(id, element)
      recomputePrimary()
      return () => {
        surfaceState.seats.delete(id)
        recomputePrimary()
      }
    }

    function mergeTurns(outline, loaded) {
      const map = new Map()
      if (Array.isArray(outline)) {
        for (const raw of outline) {
          if (raw === null || typeof raw !== 'object') continue
          const turn = raw.turn
          if (!Number.isSafeInteger(turn) || turn < 1) continue
          map.set(turn, {
            turn,
            seq: Number.isSafeInteger(raw.seq) ? raw.seq : null,
            prompt: typeof raw.prompt === 'string' ? raw.prompt : '',
            response: typeof raw.response === 'string' ? raw.response : '',
            anchorKey: null,
          })
        }
      }
      if (Array.isArray(loaded)) {
        for (const item of loaded) {
          if (item === null || typeof item !== 'object') continue
          const turn = item.turn
          if (!Number.isSafeInteger(turn) || turn < 1) continue
          const current = map.get(turn)
          map.set(turn, {
            turn,
            seq: current === null || current === undefined ? null : current.seq,
            prompt: typeof item.prompt === 'string' && item.prompt !== '' ? item.prompt : current?.prompt ?? '',
            response: typeof item.response === 'string' && item.response !== '' ? item.response : current?.response ?? '',
            anchorKey: typeof item.anchorKey === 'string' ? item.anchorKey : null,
          })
        }
      }
      return [...map.values()].sort((left, right) => left.turn - right.turn)
    }

    function visibleRow(row) {
      if (row.hasAttribute('data-turn-process-hidden')) return false
      return row.getBoundingClientRect().height > 0
    }

    function conversationVisibleRect(content, scroller) {
      const contentBox = content.getBoundingClientRect()
      const scrollerBox = scroller.getBoundingClientRect()
      const left = Math.max(0, contentBox.left, scrollerBox.left)
      const right = Math.min(window.innerWidth, contentBox.right, scrollerBox.right)
      const top = Math.max(0, contentBox.top, scrollerBox.top)
      let bottom = Math.min(window.innerHeight, contentBox.bottom, scrollerBox.bottom)
      const composer = scroller.querySelector('[data-composer-seat]') ?? content.querySelector('[data-composer-seat]')
      if (composer !== null) {
        const box = composer.getBoundingClientRect()
        if (box.height > 0 && box.top > top && box.top < bottom) bottom = box.top
      }
      return { left, right, top, bottom }
    }

    function findRow(content, item) {
      let hidden = null
      if (item.anchorKey !== null) {
        for (const row of content.querySelectorAll('[data-chat-anchor-key]')) {
          if (row.dataset.chatAnchorKey !== item.anchorKey) continue
          if (visibleRow(row)) return row
          hidden = row
        }
      }
      const turnRows = content.querySelectorAll('[data-chat-turn]')
      for (const row of turnRows) {
        if (Number(row.dataset.chatTurn) !== item.turn) continue
        if (visibleRow(row)) return row
        if (hidden === null) hidden = row
      }
      return hidden
    }

    function turnName(t, turn) {
      return t('rail.turn', { turn })
    }

    function previewInk(hex) {
      const value = HEX_COLOR.test(hex) ? hex : '#757575'
      const r = parseInt(value.slice(1, 3), 16)
      const g = parseInt(value.slice(3, 5), 16)
      const b = parseInt(value.slice(5, 7), 16)
      const light = (0.299 * r + 0.587 * g + 0.114 * b) / 255 > 0.62
      return light
        ? {
          ink: '#101820', muted: '#3A4757', user: '#A11D33', agent: '#075E8A',
          grid: 'rgba(15,23,42,.07)', head: 'rgba(255,255,255,.16)', border: 'rgba(15,23,42,.2)',
        }
        : {
          ink: '#F2F7FF', muted: '#B4C2D4', user: '#FF8A9B', agent: '#7CD4FF',
          grid: 'rgba(255,255,255,.055)', head: 'rgba(0,0,0,.12)', border: 'rgba(255,255,255,.2)',
        }
    }

    /** Static, decimated rail marks: re-renders only when the turn ladder or geometry changes. */
    const BaseTicks = React.memo(function BaseTicks({ items }) {
      return h(React.Fragment, null, items.map(item => h('i', {
        key: item.key,
        className: `ts-tick base${item.major ? ' major' : ''}`,
        style: {
          top: `${item.top}px`,
          width: item.major ? '7px' : '5px',
          opacity: item.major ? 0.68 : 0.42,
          background: item.bar,
          '--g': item.glow,
        },
        'aria-hidden': true,
      })))
    })

    function useSettings(store) {
      return useSyncExternalStore(store.subscribe, store.get, store.get)
    }

    function TurnScrubber(props) {
      const {
        t, store, openPlugins, localeSubscribe, localeSnapshot,
        sessionId, useChat, useProjection, contextMenus, selectionSearch,
      } = props
      const id = useId()
      const anchorRef = useRef(null)
      const trackRef = useRef(null)
      const wrapRef = useRef(null)
      const gearRef = useRef(null)
      const settingsCloseRef = useRef(null)
      const previewRef = useRef(null)
      const searchInputRef = useRef(null)
      const historyRef = useRef(null)
      const settingsRef = useRef(null)
      const previewHoverRef = useRef(false)
      const [resetArmed, setResetArmed] = useState(false)
      const resetHoldTimerRef = useRef(0)
      const resetArmedRef = useRef(false)
      const searchClearTimerRef = useRef(0)
      const searchClearArmedRef = useRef(false)
      const fileRef = useRef(null)
      const audioRef = useRef(null)
      const audioStopRef = useRef(null)
      const audioContextRef = useRef(null)
      const lastTickAtRef = useRef(0)
      const dragRef = useRef(false)
      const dragIndexRef = useRef(null)
      const busyRef = useRef(false)
      const engagedRef = useRef(false)
      const hoverIndexRef = useRef(null)
      const hoverTimerRef = useRef(null)
      const hideTimerRef = useRef(null)
      const jumpTokenRef = useRef(0)
      const activeRef = useRef(null)
      const lastTurnRef = useRef(null)
      const lastSessionRef = useRef(sessionId)
      const trackRectRef = useRef(null)
      const pointerRafRef = useRef(0)
      const lastPointerYRef = useRef(null)
      const pointerMoveRef = useRef(null)
      const previewDragRef = useRef(null)
      const previewDragPosRef = useRef(null)
      const lensDragStartRef = useRef(null)
      const selectionHoldRef = useRef(0)
      const userScrollUntilRef = useRef(0)
      const lastMemorySessionRef = useRef(null)
      const restoredSessionRef = useRef(null)
      const pendingRestoreRef = useRef(null)
      const restoreLockRef = useRef(null)
      const jumpToRef = useRef(null)
      const holdBottomTimerRef = useRef(0)
      const holdBottomStartRef = useRef(null)

      useSyncExternalStore(localeSubscribe, localeSnapshot, localeSnapshot)
      const settings = useSettings(store)

      const [surface, setSurface] = useState(null)
      const [rect, setRect] = useState(null)
      const [viewport, setViewport] = useState({ width: 0, height: 0 })
      const [hostRail, setHostRail] = useState(false)
      const [activeTurn, setActiveTurn] = useState(null)
      const [previewTurn, setPreviewTurn] = useState(null)
      const [settingsOpen, setSettingsOpen] = useState(false)
      const [searchOpen, setSearchOpen] = useState(false)
      const [searchQuery, setSearchQuery] = useState('')
      const [searchMode, setSearchMode] = useState('exact')
      const [searchIndex, setSearchIndex] = useState(0)
      const [searchFocusRequest, setSearchFocusRequest] = useState(0)
      const [historyOpen, setHistoryOpen] = useState(false)
      const [pageSearch, setPageSearch] = useState(null)
      const [searchHistoryRevision, setSearchHistoryRevision] = useState(0)
      const [searchClearArmed, setSearchClearArmed] = useState(false)
      const [dragging, setDragging] = useState(false)
      const [busy, setBusy] = useState(false)
      const [toast, setToast] = useState(null)
      const [previewDragPos, setPreviewDragPos] = useState(null)
      const [previewDragging, setPreviewDragging] = useState(false)
      const [colorDraft, setColorDraft] = useState(settings.previewBg)
      const [markDots, setMarkDots] = useState([])
      const [restoreRequest, setRestoreRequest] = useState(0)

      const isPrimary = useSyncExternalStore(surfaceSubscribe, surfaceSnapshot, surfaceSnapshot) === id
      const panelActive = props.usePanelInfo(info => info.activePanelId !== null)

      const outline = useProjection('turnOutline')
      const loaded = useChat(snapshot => snapshot.navigation.items())
      const timelineTurns = useChat(snapshot => snapshot.timeline.turns)
      const searchSnapshot = useChat(snapshot => (searchOpen ? snapshot : null))
      const searchMessages = useMemo(
        () => (searchOpen && searchSnapshot !== null ? collectSearchMessages(searchSnapshot) : []),
        [searchOpen, searchSnapshot],
      )
      const searchResults = useMemo(
        () => searchFindResults(searchMessages, searchQuery, searchMode),
        [searchMessages, searchQuery, searchMode],
      )
      const turns = useMemo(() => mergeTurns(outline, loaded), [outline, loaded])
      const turnCount = turns.length
      const latestTurn = turnCount > 0 ? turns[turnCount - 1].turn : null
      const memoryEnabled = settings.enabled && settings.turnMemory === 'keep'
      const activeIndex = useMemo(() => {
        if (activeTurn === null) return -1
        return turns.findIndex(item => item.turn === activeTurn)
      }, [turns, activeTurn])
      const currentIndex = activeIndex < 0 ? turnCount - 1 : activeIndex
      const current = currentIndex >= 0 ? turns[currentIndex] : undefined
      const minTurn = turnCount > 0 ? turns[0].turn : 1
      const maxTurn = turnCount > 0 ? turns[turnCount - 1].turn : 1
      const color = current === undefined ? PALETTE[0] : PALETTE[(current.turn - 1) % PALETTE.length]
      const userLabel = settings.userLabel.trim() !== '' ? settings.userLabel.trim() : t('preview.user')
      const agentLabel = settings.agentLabel.trim() !== '' ? settings.agentLabel.trim() : t('preview.agent')
      const previewItem = previewTurn === null
        ? undefined
        : turns.find(item => item.turn === previewTurn)
      const searchActiveIndex = searchResults.length === 0
        ? 0
        : Math.min(Math.max(searchIndex, 0), searchResults.length - 1)
      const searchResult = searchOpen ? searchResults[searchActiveIndex] : undefined
      const previewLocation = previewItem === undefined ? undefined : timelineTurns?.get(previewItem.turn)
      const previewStartTime = previewLocation?.start?.time
      const previewEndTime = previewLocation?.end?.time ?? previewStartTime
      const previewUserDate = formatLocalDateTime(previewStartTime)
      const previewAgentDate = formatLocalDateTime(previewEndTime)
      const previewUserDateTitle = formatLocalDateTime(previewStartTime)
      const previewAgentDateTitle = formatLocalDateTime(previewEndTime)
      const sessionKey = String(sessionId)
      const searchHistory = useMemo(
        () => (settings.searchHistory === 'remember' ? searchHistoryStore.list(sessionKey) : []),
        [settings.searchHistory, sessionKey, searchHistoryRevision],
      )
      const explicitPreviewPin = Object.prototype.hasOwnProperty.call(settings.previewPins, sessionKey)
        ? settings.previewPins[sessionKey]
        : null
      const previewPinned = explicitPreviewPin === true
      const cardTurn = searchOpen
        ? (searchResult === undefined ? (current === undefined ? latestTurn : current.turn) : searchResult.turn)
        : (previewItem === undefined ? null : previewItem.turn)
      const previewColor = cardTurn === null || cardTurn === undefined
        ? color
        : PALETTE[(cardTurn - 1) % PALETTE.length]
      const showToast = useCallback((text) => {
        setToast({ text, at: Date.now() })
        const timer = setTimeout(() => { setToast(existing => (existing !== null && Date.now() - existing.at >= 2400 ? null : existing)) }, 2600)
        return () => clearTimeout(timer)
      }, [])
      const closeSettings = useCallback(() => {
        setSettingsOpen(false)
        if (gearRef.current !== null) gearRef.current.focus({ preventScroll: true })
      }, [])
      const holdSelection = useCallback((ms) => {
        userScrollUntilRef.current = 0
        selectionHoldRef.current = performance.now() + ms
      }, [])
      const flushTurnMemory = useCallback(() => {
        turnMemoryStore.flush()
      }, [])
      const cancelRestore = useCallback(() => {
        pendingRestoreRef.current = null
        if (restoreLockRef.current === null) return
        restoreLockRef.current = null
        selectionHoldRef.current = 0
        jumpTokenRef.current += 1
        busyRef.current = false
        setBusy(false)
      }, [])

      useEffect(() => { activeRef.current = activeTurn }, [activeTurn])

      useEffect(() => {
        if (!historyOpen) return
        const onResize = () => setHistoryOpen(false)
        window.addEventListener('resize', onResize)
        return () => window.removeEventListener('resize', onResize)
      }, [historyOpen])

      // Resolve the owning conversation surface once mounted.
      useEffect(() => {
        const node = anchorRef.current
        if (node === null) return
        const content = node.closest('[data-conversation-content]')
        if (content === null) return
        const scroller = content.querySelector('[data-conversation-scroll]') ?? content
        setSurface({ content, scroller, sessionId })
        return registerSurface(id, content)
      }, [id, sessionId])

      // Keep the conversation rectangle and the viewport in sync.
      useEffect(() => {
        if (surface === null) return
        let frame = 0
        const measure = () => {
          frame = 0
          trackRectRef.current = null
          const box = surface.content.getBoundingClientRect()
          let visible = box.width > 80 && box.height > 80
          if (visible && typeof surface.content.checkVisibility === 'function') {
            try { visible = surface.content.checkVisibility({ checkOpacity: false, checkVisibilityCSS: true }) } catch { /* older engine */ }
          }
          let host = false
          for (const nav of surface.content.querySelectorAll('nav')) {
            const railBox = nav.getBoundingClientRect()
            if (railBox.width > 0 && railBox.width <= 60 && railBox.height > 36
              && railBox.right >= box.right - 60 && railBox.left >= box.right - 100) { host = true; break }
          }
          setHostRail(previous => (previous === host ? previous : host))
          setViewport(previous => (previous.width === window.innerWidth && previous.height === window.innerHeight
            ? previous
            : { width: window.innerWidth, height: window.innerHeight }))
          setRect(previous => {
            if (previous !== null
              && previous.visible === visible
              && Math.abs(previous.left - box.left) < 0.6
              && Math.abs(previous.right - box.right) < 0.6
              && Math.abs(previous.top - box.top) < 0.6
              && Math.abs(previous.height - box.height) < 0.6) return previous
            return { left: box.left, right: box.right, top: box.top, height: box.height, width: box.width, visible }
          })
        }
        const schedule = () => { if (frame === 0) frame = requestAnimationFrame(measure) }
        measure()
        recomputePrimary()
        const observer = new ResizeObserver(schedule)
        observer.observe(surface.content)
        if (surface.scroller !== surface.content) observer.observe(surface.scroller)
        window.addEventListener('resize', schedule)
        return () => {
          if (frame !== 0) cancelAnimationFrame(frame)
          observer.disconnect()
          window.removeEventListener('resize', schedule)
        }
      }, [surface])

      // Follow the latest turn, or restore this session's remembered turn once.
      useEffect(() => {
        const sessionChanged = lastSessionRef.current !== sessionId
        lastSessionRef.current = sessionId
        if (sessionChanged) {
          lastTurnRef.current = null
          pendingRestoreRef.current = null
          cancelRestore()
          setPreviewTurn(null)
          setSearchOpen(false)
          setSearchQuery('')
          setSearchMode('exact')
          setSearchIndex(0)
          setHistoryOpen(false)
          setPageSearch(null)
          flushTurnMemory()
        }
        if (turnCount === 0) {
          lastTurnRef.current = null
          setActiveTurn(null)
          setSearchOpen(false)
          setHistoryOpen(false)
          setPageSearch(null)
          return
        }
        const last = latestTurn
        if (sessionChanged || restoredSessionRef.current !== sessionId) {
          const remembered = memoryEnabled ? turnMemoryStore.map[String(sessionId)] : undefined
          const validMemory = Number.isSafeInteger(remembered) && turns.some(item => item.turn === remembered)
          const target = validMemory ? remembered : last
          pendingRestoreRef.current = validMemory ? { sessionId, turn: remembered } : null
          restoreLockRef.current = validMemory ? { sessionId, turn: remembered } : null
          if (validMemory) selectionHoldRef.current = performance.now() + 3000
          restoredSessionRef.current = sessionId
          lastTurnRef.current = last
          setActiveTurn(target)
          if (validMemory) setRestoreRequest(value => value + 1)
          return
        }
        if (restoreLockRef.current !== null && restoreLockRef.current.sessionId === sessionId) {
          return
        }
        if (busyRef.current || performance.now() < selectionHoldRef.current) {
          lastTurnRef.current = last
          return
        }
        setActiveTurn(previous => {
          if (previous === null) return last
          if (!turns.some(item => item.turn === previous)) return last
          if (previous === lastTurnRef.current) return last
          return previous
        })
        lastTurnRef.current = last
      }, [sessionId, turns, turnCount, memoryEnabled, latestTurn, flushTurnMemory, cancelRestore])

      // Clear mode owns no memory: wipe the map and reset to the latest turn.
      useEffect(() => {
        if (settings.turnMemory !== 'clear') return
        pendingRestoreRef.current = null
        cancelRestore()
        turnMemoryStore.clear()
        if (turnCount > 0 && latestTurn !== null) setActiveTurn(latestTurn)
      }, [settings.turnMemory, cancelRestore])

      // Keep mode records the active turn for this session, throttled to one write.
      useEffect(() => {
        if (!memoryEnabled || activeTurn === null || turnCount === 0) return
        if (restoreLockRef.current !== null) return
        const key = String(sessionId)
        if (lastMemorySessionRef.current !== key) {
          lastMemorySessionRef.current = key
          return
        }
        turnMemoryStore.remember(sessionId, activeTurn)
      }, [activeTurn, sessionId, memoryEnabled, turnCount])

      // Entering Keep (or resuming from pause) must record the current turn too.
      useEffect(() => {
        if (!memoryEnabled || activeTurn === null || turnCount === 0) return
        if (restoreLockRef.current !== null) return
        lastMemorySessionRef.current = String(sessionId)
        turnMemoryStore.remember(sessionId, activeTurn)
      }, [memoryEnabled])

      useEffect(() => {
        const onHide = () => turnMemoryStore.flush()
        window.addEventListener('pagehide', onHide)
        return () => {
          window.removeEventListener('pagehide', onHide)
          turnMemoryStore.flush()
        }
      }, [])

      // Typing, clicking a control, or sending ends the restore lock; a mere
      // click on transcript text does not.
      useEffect(() => {
        if (!isPrimary) return
        const onUserPointer = (event) => {
          const target = event.target
          if (!(target instanceof Element)) return
          if (target.closest('.ts-track, .ts-lens, .ts-cap, .ts-gear, .ts-bottom, .ts-preview, .ts-settings, .ts-toast') !== null) return
          if (target.closest('button, [role="button"], textarea, input, [contenteditable]') !== null) cancelRestore()
        }
        const onUserKey = (event) => {
          const target = event.target
          if (target instanceof HTMLElement
            && target.closest('.ts-settings') === null
            && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) {
            cancelRestore()
          }
        }
        document.addEventListener('pointerdown', onUserPointer, true)
        document.addEventListener('keydown', onUserKey, true)
        return () => {
          document.removeEventListener('pointerdown', onUserPointer, true)
          document.removeEventListener('keydown', onUserKey, true)
        }
      }, [cancelRestore, isPrimary])

      // The rail doubles as a reading indicator.
      useEffect(() => {
        if (!isPrimary || surface === null || turnCount === 0) return
        const { content, scroller } = surface
        let frame = 0
        let lastSync = 0
        let initial = true
        const markUserScroll = () => {
          cancelRestore()
          userScrollUntilRef.current = performance.now() + 1500
        }
        const sync = () => {
          frame = 0
          if (dragRef.current || busyRef.current) return
          const now = performance.now()
          const userScrolling = now < userScrollUntilRef.current
          if (restoreLockRef.current !== null && !userScrolling) return
          if (!initial && !userScrolling) return
          if (now < selectionHoldRef.current && !userScrolling) return
          initial = false
          if (now - lastSync < 90) return
          lastSync = now
          const rows = content.querySelectorAll('[data-chat-turn]')
          if (rows.length === 0) return
          const top = scroller.getBoundingClientRect().top + 48
          const nearBottom = scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 48
          let firstAbove = null
          let lastRow = null
          for (const row of rows) {
            const box = row.getBoundingClientRect()
            if (box.height <= 0) continue
            const value = Number(row.dataset.chatTurn)
            if (!Number.isSafeInteger(value) || value < 1) continue
            lastRow = value
            if (firstAbove === null && box.bottom > top) firstAbove = value
          }
          const next = nearBottom ? lastRow : firstAbove
          if (next !== null && next !== activeRef.current) setActiveTurn(next)
        }
        const onScroll = () => {
          const now = performance.now()
          if (now < userScrollUntilRef.current) userScrollUntilRef.current = now + 1500
          if (frame === 0) frame = requestAnimationFrame(sync)
        }
        const onKey = (event) => {
          if (engagedRef.current) return
          if (!['PageUp', 'PageDown', 'Home', 'End', 'ArrowUp', 'ArrowDown'].includes(event.key)) return
          const target = event.target
          if (target instanceof HTMLElement
            && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) return
          markUserScroll()
        }
        scroller.addEventListener('wheel', markUserScroll, { passive: true })
        scroller.addEventListener('touchmove', markUserScroll, { passive: true })
        const onScrollerPointerDown = (event) => {
          if (event.target === scroller) markUserScroll()
        }
        scroller.addEventListener('pointerdown', onScrollerPointerDown)
        window.addEventListener('keydown', onKey)
        scroller.addEventListener('scroll', onScroll, { passive: true })
        frame = requestAnimationFrame(sync)
        return () => {
          if (frame !== 0) cancelAnimationFrame(frame)
          userScrollUntilRef.current = 0
          scroller.removeEventListener('wheel', markUserScroll)
          scroller.removeEventListener('touchmove', markUserScroll)
          scroller.removeEventListener('pointerdown', onScrollerPointerDown)
          window.removeEventListener('keydown', onKey)
          scroller.removeEventListener('scroll', onScroll)
        }
      }, [isPrimary, surface, turnCount, cancelRestore])

      useEffect(() => {
        if (settings.startMarker !== 'show' || !settings.enabled || !isPrimary || panelActive || surface === null || turnCount === 0) {
          setMarkDots(previous => (previous.length === 0 ? previous : []))
          return
        }
        const { content, scroller } = surface
        let frame = 0
        let last = 0
        const update = () => {
          frame = 0
          if (busyRef.current || restoreLockRef.current !== null) {
            setMarkDots(previous => (previous.length === 0 ? previous : []))
            return
          }
          const now = performance.now()
          if (now - last < 160) return
          last = now
          const visible = conversationVisibleRect(content, scroller)
          if (visible.right <= visible.left || visible.bottom <= visible.top) {
            setMarkDots(previous => (previous.length === 0 ? previous : []))
            return
          }
          const seen = new Set()
          const dots = []
          for (const row of content.querySelectorAll('[data-chat-flow-kind="user"]')) {
            const turn = Number(row.dataset.chatTurn)
            if (!Number.isSafeInteger(turn) || turn < 1 || seen.has(turn)) continue
            seen.add(turn)
            const box = row.getBoundingClientRect()
            if (box.height <= 0 || box.bottom < visible.top || box.top > visible.bottom) continue
            let anchor = box
            for (const child of row.children) {
              const childBox = child.getBoundingClientRect()
              if (childBox.width > 0 && childBox.height > 0) { anchor = childBox; break }
            }
            const x = Math.max(6, visible.left + 2, anchor.left - 8)
            const y = anchor.top + 10
            if (x + 4 > visible.right || y < visible.top || y + 4 > visible.bottom) continue
            const palette = PALETTE[(turn - 1) % PALETTE.length]
            dots.push({
              key: `dot-${turn}`,
              x,
              y,
              color: palette.bar,
              glow: palette.glow,
            })
          }
          setMarkDots(previous => {
            if (previous.length === dots.length
              && previous.every((dot, index) => dot.key === dots[index].key
                && Math.abs(dot.x - dots[index].x) < 0.5
                && Math.abs(dot.y - dots[index].y) < 0.5)) return previous
            return dots
          })
        }
        const schedule = () => { if (frame === 0) frame = requestAnimationFrame(update) }
        schedule()
        scroller.addEventListener('scroll', schedule, { passive: true })
        return () => {
          if (frame !== 0) cancelAnimationFrame(frame)
          scroller.removeEventListener('scroll', schedule)
        }
      }, [settings.startMarker, settings.enabled, isPrimary, panelActive, surface, turnCount, viewport.width, viewport.height])

      useEffect(() => {
        if (!settingsOpen) return
        settingsCloseRef.current?.focus({ preventScroll: true })
      }, [settingsOpen])

      useEffect(() => {
        setColorDraft(settings.previewBg)
      }, [settings.previewBg])

      // Close the settings card when clicking elsewhere.
      useEffect(() => {
        if (!settingsOpen) return
        const onDown = (event) => {
          const target = event.target
          if (settingsRef.current !== null && settingsRef.current.contains(target)) return
          if (wrapRef.current !== null && wrapRef.current.contains(target)) return
          setSettingsOpen(false)
        }
        document.addEventListener('pointerdown', onDown, true)
        return () => document.removeEventListener('pointerdown', onDown, true)
      }, [settingsOpen])

      useEffect(() => {
        if (!panelActive) return
        setPreviewTurn(null)
        setSettingsOpen(false)
        setSearchOpen(false)
        setHistoryOpen(false)
        setPageSearch(null)
      }, [panelActive])

      useEffect(() => {
        if (previewTurn !== null || searchOpen) return
        previewDragRef.current = null
        previewDragPosRef.current = null
        setPreviewDragging(false)
        setPreviewDragPos(null)
      }, [previewTurn, searchOpen])

      useEffect(() => {
        if (searchResults.length === 0) {
          if (searchIndex !== 0) setSearchIndex(0)
          return
        }
        if (searchIndex >= searchResults.length) setSearchIndex(searchResults.length - 1)
      }, [searchResults.length, searchIndex])

      useEffect(() => {
        if (!searchOpen || searchFocusRequest === 0) return
        const timer = setTimeout(() => {
          const input = searchInputRef.current
          if (input === null) return
          input.focus({ preventScroll: true })
          try { input.select() } catch { /* ignore */ }
        }, 0)
        return () => clearTimeout(timer)
      }, [searchOpen, searchFocusRequest])

      useEffect(() => {
        if (!searchOpen) return
        if (searchNormalizeText(searchQuery).text === '') {
          setPageSearch(previous => (previous === null ? previous : null))
          return
        }
        setPageSearch(previous => (
          previous !== null && previous.query === searchQuery && previous.mode === searchMode
            ? previous
            : { query: searchQuery, mode: searchMode }
        ))
      }, [searchOpen, searchQuery, searchMode])

      useEffect(() => {
        if (settings.searchHistory !== 'clear') return
        searchHistoryStore.clearAll()
        setSearchHistoryRevision(previous => previous + 1)
        setHistoryOpen(false)
      }, [settings.searchHistory])

      useEffect(() => {
        if (!historyOpen) return
        const onDown = (event) => {
          const target = event.target
          if (!(target instanceof Node)) return
          if (historyRef.current !== null && historyRef.current.contains(target)) return
          if (searchInputRef.current !== null && searchInputRef.current.contains(target)) return
          setHistoryOpen(false)
        }
        document.addEventListener('pointerdown', onDown, true)
        return () => document.removeEventListener('pointerdown', onDown, true)
      }, [historyOpen])

      const hintScheduledRef = useRef(false)
      useEffect(() => {
        if (hintScheduledRef.current || !isPrimary || panelActive || surface === null || turnCount === 0) return
        let seen = false
        try { seen = localStorage.getItem(HINT_KEY) !== null } catch { /* private mode */ }
        if (seen) { hintScheduledRef.current = true; return }
        hintScheduledRef.current = true
        const timer = setTimeout(() => {
          showToast(t('rail.hint'))
          try { localStorage.setItem(HINT_KEY, '1') } catch { /* private mode */ }
        }, 1200)
        return () => { clearTimeout(timer); hintScheduledRef.current = false }
      }, [isPrimary, panelActive, surface, turnCount, showToast, t])

      useEffect(() => () => {
        if (hoverTimerRef.current !== null) clearTimeout(hoverTimerRef.current)
        if (hideTimerRef.current !== null) clearTimeout(hideTimerRef.current)
        if (pointerRafRef.current !== 0) cancelAnimationFrame(pointerRafRef.current)
        if (audioStopRef.current !== null) clearTimeout(audioStopRef.current)
        if (audioRef.current !== null) { try { audioRef.current.pause() } catch { /* ignore */ } }
        if (audioContextRef.current !== null) { try { void audioContextRef.current.close() } catch { /* ignore */ } }
      }, [])

      const dense = turnCount > DENSE_THRESHOLD
      const stride = dense ? Math.ceil(turnCount / MAX_BASE_TICKS) : 1
      const railHeight = useMemo(() => {
        if (rect === null) return dense ? 360 : 120
        const available = rect.height * 0.62
        if (dense) return clamp(160, Math.min(360, available), 400)
        const desired = turnCount > 1 ? 24 + (turnCount - 1) * 9 : 84
        return clamp(96, Math.min(desired, available), 520)
      }, [rect, turnCount, dense])
      const wrapHeight = railHeight + 72
      const pitch = turnCount > 1 ? (railHeight - 12) / (turnCount - 1) : 0
      const tickY = useCallback((index) => (turnCount > 1 ? 6 + index * pitch : railHeight / 2), [turnCount, pitch, railHeight])
      const activeY = turnCount > 0 ? tickY(currentIndex) : 0
      const hotGap = Math.max(pitch, 8)

      const baseTicks = useMemo(() => {
        if (turnCount === 0) return []
        const items = []
        let display = 0
        for (let index = 0; index < turnCount; index += stride) {
          const item = turns[index]
          const palette = PALETTE[(item.turn - 1) % PALETTE.length]
          items.push({
            key: `base-${item.turn}`,
            top: tickY(index),
            bar: palette.bar,
            glow: palette.glow,
            major: display % 5 === 0,
          })
          display += 1
        }
        return items
      }, [turns, turnCount, stride, tickY])

      const hotTicks = []
      const seenHot = new Set()
      if (turnCount > 0 && currentIndex >= 0) {
        for (let offset = -1; offset <= 1; offset += 1) {
          const index = clamp(currentIndex + offset, 0, turnCount - 1)
          if (seenHot.has(index)) continue
          seenHot.add(index)
          const item = turns[index]
          const palette = PALETTE[(item.turn - 1) % PALETTE.length]
          const current = index === currentIndex
          hotTicks.push(h('i', {
            key: `hot-${item.turn}`,
            className: `ts-tick hot${current ? ' current' : ''}`,
            style: {
              top: `${(index - currentIndex) * hotGap}px`,
              width: current ? '20px' : '13px',
              height: current ? '4px' : '3px',
              background: palette.bar,
              '--c': palette.bar,
              '--g': palette.glow,
            },
            'aria-hidden': true,
          }))
        }
      }

      const effectiveSide = settings.side === 'auto'
        ? (hostRail ? 'left' : 'right')
        : settings.side
      const railLeft = rect === null
        ? 0
        : effectiveSide === 'right'
          ? rect.right - (hostRail ? 64 : 32)
          : rect.left + 8
      const railTop = rect === null
        ? 0
        : clamp(rect.top + rect.height / 2, wrapHeight / 2 + 34, Math.max(wrapHeight / 2 + 34, window.innerHeight - wrapHeight / 2 - 10))
      const lensY = railTop + 22 + activeY

      const autoPreviewLeft = useMemo(() => {
        if (rect === null) return 0
        let left = effectiveSide === 'right' ? railLeft - 360 : railLeft + 68
        if (left < 8) left = railLeft + 68
        if (left + 320 > window.innerWidth - 8) left = railLeft - 360
        return clamp(left, 8, Math.max(8, window.innerWidth - 328))
      }, [rect, railLeft, effectiveSide, viewport.width])
      const viewportHeight = viewport.height > 0 ? viewport.height : window.innerHeight
      const searchCardHeight = Math.max(SEARCH_CARD_MIN_HEIGHT, Math.min(
        Math.round(148 + settings.fontSize * 8.3),
        SEARCH_CARD_MAX_HEIGHT,
        Math.max(SEARCH_CARD_MIN_HEIGHT, viewportHeight - 20),
      ))
      const cardHeight = searchOpen ? searchCardHeight : 188
      const defaultPreviewTop = clamp(rect === null ? 10 : rect.top + rect.height / 2 - cardHeight / 2, 10, Math.max(10, viewportHeight - cardHeight - 10))
      const previewLeft = clamp(previewDragPos?.x ?? settings.previewPos?.x ?? autoPreviewLeft, 8, Math.max(8, window.innerWidth - 328))
      const previewTop = clamp(previewDragPos?.y ?? settings.previewPos?.y ?? defaultPreviewTop, 10, Math.max(10, viewportHeight - cardHeight - 10))
      const settingsLeft = useMemo(() => {
        if (rect === null) return 0
        let left = effectiveSide === 'right' ? railLeft - 296 : railLeft + 68
        if (left < 8) left = railLeft + 68
        if (left + 252 > window.innerWidth - 8) left = railLeft - 296
        return clamp(left, 8, Math.max(8, window.innerWidth - 260))
      }, [rect, railLeft, effectiveSide, viewport.width])
      const settingsTop = clamp(lensY - 108, 10, Math.max(10, window.innerHeight - 400))
      const pv = previewInk(settings.previewBg)

      useEffect(() => {
        trackRectRef.current = null
      }, [railHeight, railTop, railLeft, effectiveSide, viewport.width, viewport.height])

      const playTick = useCallback(() => {
        if (settings.sound === 'muted') return
        const now = performance.now()
        if (now - lastTickAtRef.current < 70) return
        lastTickAtRef.current = now
        try {
          if (settings.sound === 'custom' && settings.customSound !== null) {
            if (audioRef.current === null || audioRef.current.src !== settings.customSound.dataUrl) {
              audioRef.current = new Audio(settings.customSound.dataUrl)
              audioRef.current.volume = 0.82
            }
            const element = audioRef.current
            try { element.currentTime = 0 } catch { /* not ready */ }
            const playing = element.play()
            if (playing !== undefined && typeof playing.catch === 'function') playing.catch(() => {})
            if (audioStopRef.current !== null) clearTimeout(audioStopRef.current)
            audioStopRef.current = setTimeout(() => { try { element.pause() } catch { /* ignore */ } }, SOUND_PLAY_LIMIT)
            return
          }
          const AudioCtor = window.AudioContext ?? window.webkitAudioContext
          if (typeof AudioCtor !== 'function') return
          if (audioContextRef.current === null) audioContextRef.current = new AudioCtor()
          const context = audioContextRef.current
          if (context.state === 'suspended') void context.resume()
          const start = context.currentTime
          const osc = context.createOscillator()
          const gain = context.createGain()
          osc.type = 'triangle'
          osc.frequency.setValueAtTime(2500, start)
          osc.frequency.exponentialRampToValueAtTime(1180, start + 0.05)
          gain.gain.setValueAtTime(0.0001, start)
          gain.gain.exponentialRampToValueAtTime(0.14, start + 0.004)
          gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.075)
          osc.connect(gain)
          gain.connect(context.destination)
          osc.start(start)
          osc.stop(start + 0.09)
          const crisp = context.createOscillator()
          const crispGain = context.createGain()
          crisp.type = 'sine'
          crisp.frequency.setValueAtTime(3900, start)
          crispGain.gain.setValueAtTime(0.0001, start)
          crispGain.gain.exponentialRampToValueAtTime(0.035, start + 0.002)
          crispGain.gain.exponentialRampToValueAtTime(0.0001, start + 0.03)
          crisp.connect(crispGain)
          crispGain.connect(context.destination)
          crisp.start(start)
          crisp.stop(start + 0.035)
        } catch {
          // Audio is an enhancement; never let it break navigation.
        }
      }, [settings.sound, settings.customSound])

      const jumpThroughHost = useCallback(async (item) => {
        if (surface === null) return false
        const content = surface.content
        const index = turns.findIndex(turn => turn.turn === item.turn)
        if (index < 0) return false
        let host = null
        const contentRight = content.getBoundingClientRect().right
        for (const nav of content.querySelectorAll('nav')) {
          const box = nav.getBoundingClientRect()
          if (box.width > 0 && box.width <= 60 && box.height > 36 && box.right >= contentRight - 60) { host = nav; break }
        }
        if (host === null) return false
        const scroller = host.firstElementChild
        if (!(scroller instanceof HTMLElement)) return false
        const find = () => host.querySelector(`button[data-index="${index}"]`)
        let button = find()
        if (button === null) {
          scroller.scrollTop = Math.max(0, index * 10 - scroller.clientHeight / 2)
          scroller.dispatchEvent(new Event('scroll', { bubbles: true }))
          await sleep(140)
          button = find()
        }
        if (!(button instanceof HTMLElement)) return false
        const label = button.getAttribute('aria-label') ?? ''
        const labelledTurn = (label.match(/\d+/g) ?? []).includes(String(item.turn))
        if (!labelledTurn) return false
        button.click()
        let found = false
        const deadline = performance.now() + 6000
        while (performance.now() < deadline) {
          await sleep(200)
          if (findRow(content, item) !== null) { found = true; await sleep(320); break }
        }
        return found
      }, [surface, turns])

      const jumpTo = useCallback(async (item, options = {}) => {
        if (surface === null || item === undefined) return false
        const quiet = options.quiet === true
        const token = ++jumpTokenRef.current
        busyRef.current = true
        holdSelection(2200)
        setBusy(true)
        try {
          const { content, scroller } = surface
          let row = findRow(content, item)
          if (row === null) {
            const delegated = await jumpThroughHost(item)
            if (token !== jumpTokenRef.current) return false
            if (delegated) {
              setActiveTurn(item.turn)
              return true
            }
            if (!quiet) showToast(t('jump.paging'))
            for (let attempt = 0; attempt < 10 && row === null; attempt++) {
              if (token !== jumpTokenRef.current || !content.isConnected) return false
              scroller.scrollTo({ top: 0, behavior: 'auto' })
              scroller.dispatchEvent(new Event('scroll', { bubbles: true }))
              await sleep(340)
              row = findRow(content, item)
            }
          }
          if (token !== jumpTokenRef.current) return false
          if (row === null) {
            if (!quiet) showToast(t('jump.notLoaded'))
            return false
          }
          const top = scroller.scrollTop + row.getBoundingClientRect().top - scroller.getBoundingClientRect().top - 24
          const reduce = typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
          scroller.scrollTo({ top: Math.max(0, top), behavior: reduce ? 'auto' : 'smooth' })
          setActiveTurn(item.turn)
          if (!reduce) await waitForScrollSettle(scroller, 1200)
          return true
        } finally {
          if (token === jumpTokenRef.current) {
            busyRef.current = false
            setBusy(false)
            holdSelection(1200)
            setActiveTurn(item.turn)
          }
        }
      }, [holdSelection, jumpThroughHost, surface, showToast, t])
      useEffect(() => { jumpToRef.current = jumpTo }, [jumpTo])

      // After a remembered session is restored, try to scroll the transcript to
      // that turn. History can still be loading; a miss is retried with backoff,
      // not replaced with the latest turn, and only the primary workspace pages.
      useEffect(() => {
        if (!memoryEnabled) {
          pendingRestoreRef.current = null
          restoreLockRef.current = null
          return
        }
        if (!isPrimary) return
        const pending = pendingRestoreRef.current
        if (pending === null || surface === null || surface.sessionId !== pending.sessionId) return
        if (pending.sessionId !== sessionId) {
          pendingRestoreRef.current = null
          return
        }
        const restoreSession = sessionId
        const item = { turn: pending.turn, anchorKey: null }
        const deadline = performance.now() + 20000
        let attempts = 0
        let timer = 0
        let cancelled = false
        let inFlight = false
        const attempt = async () => {
          if (cancelled || inFlight) return
          const lock = restoreLockRef.current
          if (lock === null || lock.sessionId !== restoreSession) return
          inFlight = true
          attempts += 1
          const target = jumpToRef.current
          const ok = target === null ? false : await target(item, { quiet: true })
          inFlight = false
          if (cancelled) return
          if (ok) {
            if (restoreLockRef.current !== null && restoreLockRef.current.sessionId === restoreSession) {
              pendingRestoreRef.current = null
            }
            return
          }
          if (performance.now() < deadline && attempts < 8) {
            timer = setTimeout(attempt, Math.min(4000, 700 * attempts))
          }
        }
        void attempt()
        return () => {
          cancelled = true
          if (timer !== 0) clearTimeout(timer)
        }
      }, [isPrimary, memoryEnabled, surface, sessionId, restoreRequest])

      const activateIndex = useCallback((index, options = {}) => {
        const item = turns[index]
        if (item === undefined) return
        cancelRestore()
        const changed = activeRef.current !== item.turn
        setActiveTurn(item.turn)
        if (options.preview !== false) setPreviewTurn(item.turn)
        if (changed && options.sound !== false) playTick()
        if (options.jump === true) void jumpTo(item)
      }, [turns, playTick, jumpTo, cancelRestore])

      const rememberSearch = useCallback((raw) => {
        if (settings.searchHistory !== 'remember') return
        if (searchHistoryStore.remember(sessionKey, raw)) {
          setSearchHistoryRevision(previous => previous + 1)
        }
      }, [settings.searchHistory, sessionKey])
      const scheduleHide = useCallback(() => {
        if (hideTimerRef.current !== null) { clearTimeout(hideTimerRef.current); hideTimerRef.current = null }
        if (previewPinned) {
          if (searchOpen) return
          if (previewTurn !== null) {
            const turn = current?.turn ?? latestTurn
            if (turn !== null) setPreviewTurn(turn)
          }
          return
        }
        hideTimerRef.current = setTimeout(() => {
          setPreviewTurn(null)
          if (searchOpen) {
            rememberSearch(searchQuery)
            setSearchOpen(false)
            setHistoryOpen(false)
            setPageSearch(null)
          }
        }, 240)
      }, [previewPinned, previewTurn, searchOpen, current?.turn, latestTurn, rememberSearch, searchQuery])
      const cancelHide = useCallback(() => {
        if (hideTimerRef.current !== null) { clearTimeout(hideTimerRef.current); hideTimerRef.current = null }
      }, [])
      const insidePluginUi = useCallback((target) => target instanceof Node && (
        (wrapRef.current !== null && wrapRef.current.contains(target))
        || (previewRef.current !== null && previewRef.current.contains(target))
        || (settingsRef.current !== null && settingsRef.current.contains(target))
        || (historyRef.current !== null && historyRef.current.contains(target))
      ), [])
      useEffect(() => {
        if (previewPinned) { cancelHide(); return }
        if ((previewTurn !== null || searchOpen) && !previewHoverRef.current) scheduleHide()
      }, [previewPinned])
      const togglePreviewPin = useCallback(() => {
        const next = !previewPinned
        store.set({ previewPins: { ...settings.previewPins, [sessionKey]: next } })
        if (next) cancelHide()
        else if (!previewHoverRef.current) scheduleHide()
      }, [previewPinned, settings.previewPins, sessionKey, store, cancelHide, scheduleHide])
      const selectedPreviewText = useCallback(() => {
        const selection = window.getSelection()
        if (selection === null || selection.isCollapsed) return ''
        const anchor = selection.anchorNode
        const focus = selection.focusNode
        if (!(anchor instanceof Node) || previewRef.current === null || !previewRef.current.contains(anchor)) return ''
        if (focus instanceof Node && !previewRef.current.contains(focus)) return ''
        return selection.toString().replace(/\s+/g, ' ').trim()
      }, [])
      const clearSessionSearchHistory = useCallback(() => {
        searchHistoryStore.clearSession(sessionKey)
        setSearchHistoryRevision(previous => previous + 1)
        setHistoryOpen(false)
        showToast(t('search.historyClearedSession'))
      }, [sessionKey, showToast, t])
      const closeSearch = useCallback(() => {
        rememberSearch(searchQuery)
        setSearchOpen(false)
        setHistoryOpen(false)
        setPageSearch(null)
        if (previewPinned && previewTurn === null) {
          const target = current?.turn ?? latestTurn
          if (target !== null && target !== undefined) setPreviewTurn(target)
        }
      }, [previewPinned, previewTurn, current?.turn, latestTurn, rememberSearch, searchQuery])
      const openSearch = useCallback((initialText, initialMode) => {
        cancelRestore()
        cancelHide()
        setSettingsOpen(false)
        setSearchOpen(true)
        setSearchMode(initialMode === 'fuzzy' ? 'fuzzy' : 'exact')
        setSearchIndex(0)
        setHistoryOpen(false)
        if (typeof initialText === 'string') setSearchQuery(initialText.replace(/\s+/g, ' ').trim())
        setSearchFocusRequest(previous => previous + 1)
      }, [cancelRestore, cancelHide])
      const toggleSearch = useCallback((initialText, initialMode) => {
        if (searchOpen || pageSearch !== null) closeSearch()
        else openSearch(initialText, initialMode)
      }, [searchOpen, closeSearch, openSearch, pageSearch])
      const chooseSearchHistory = useCallback((entry) => {
        rememberSearch(entry)
        setSearchQuery(entry)
        setSearchIndex(0)
        setHistoryOpen(false)
        setSearchFocusRequest(previous => previous + 1)
      }, [rememberSearch])
      const removeSearchHistoryEntry = useCallback((entry) => {
        searchHistoryStore.remove(sessionKey, entry)
        setSearchHistoryRevision(previous => previous + 1)
        if (searchHistoryStore.list(sessionKey).length === 0) setHistoryOpen(false)
      }, [sessionKey])
      const stepSearch = useCallback((delta) => {
        const length = searchResults.length
        if (length === 0) return
        rememberSearch(searchQuery)
        cancelHide()
        setSearchIndex(previous => {
          const active = Math.min(Math.max(previous, 0), length - 1)
          return (active + delta + length) % length
        })
      }, [searchResults.length, cancelHide, rememberSearch, searchQuery])
      const jumpToSearchResult = useCallback(() => {
        if (searchResult === undefined) return
        rememberSearch(searchQuery)
        cancelHide()
        setPageSearch(searchNormalizeText(searchQuery).text === '' ? null : { query: searchQuery, mode: searchMode })
        setSearchOpen(false)
        setHistoryOpen(false)
        setPreviewTurn(searchResult.turn)
        const item = turns.find(entry => entry.turn === searchResult.turn) ?? { turn: searchResult.turn, anchorKey: null }
        void jumpTo(item)
      }, [searchResult, searchQuery, searchMode, rememberSearch, cancelHide, turns, jumpTo])
      useEffect(() => {
        if (!isPrimary || selectionSearch === null || selectionSearch === undefined) return
        const handler = (value) => {
          if (value === null || value === undefined || value.sessionId !== String(sessionId)) return
          if (typeof value.text !== 'string') return
          const text = value.text.replace(/\s+/g, ' ').trim()
          if (text !== '') openSearch(text)
        }
        const clearHandler = (value) => {
          if (value === null || value === undefined || value.sessionId !== String(sessionId)) return
          clearSessionSearchHistory()
        }
        selectionSearch.handler = handler
        selectionSearch.clearHistoryHandler = clearHandler
        return () => {
          if (selectionSearch.handler === handler) selectionSearch.handler = null
          if (selectionSearch.clearHistoryHandler === clearHandler) selectionSearch.clearHistoryHandler = null
        }
      }, [isPrimary, selectionSearch, sessionId, openSearch, clearSessionSearchHistory])
      const cancelResetHold = useCallback(() => {
        if (resetHoldTimerRef.current !== 0) {
          clearTimeout(resetHoldTimerRef.current)
          resetHoldTimerRef.current = 0
        }
        resetArmedRef.current = false
        setResetArmed(false)
      }, [])
      const startResetHold = useCallback(() => {
        cancelResetHold()
        resetHoldTimerRef.current = setTimeout(() => {
          resetHoldTimerRef.current = 0
          resetArmedRef.current = true
          setResetArmed(true)
        }, 1200)
      }, [cancelResetHold])
      const finishResetHold = useCallback(() => {
        if (resetHoldTimerRef.current !== 0) {
          clearTimeout(resetHoldTimerRef.current)
          resetHoldTimerRef.current = 0
        }
        const armed = resetArmedRef.current
        resetArmedRef.current = false
        setResetArmed(false)
        if (!armed) return
        store.set({ previewPins: {} })
        showToast(t('settings.pinResetDone'))
      }, [store, t, showToast])
      const cancelSearchClearHold = useCallback(() => {
        if (searchClearTimerRef.current !== 0) {
          clearTimeout(searchClearTimerRef.current)
          searchClearTimerRef.current = 0
        }
        searchClearArmedRef.current = false
        setSearchClearArmed(false)
      }, [])
      const startSearchClearHold = useCallback(() => {
        cancelSearchClearHold()
        searchClearTimerRef.current = setTimeout(() => {
          searchClearTimerRef.current = 0
          searchClearArmedRef.current = true
          setSearchClearArmed(true)
        }, 1200)
      }, [cancelSearchClearHold])
      const finishSearchClearHold = useCallback(() => {
        if (searchClearTimerRef.current !== 0) {
          clearTimeout(searchClearTimerRef.current)
          searchClearTimerRef.current = 0
        }
        const armed = searchClearArmedRef.current
        searchClearArmedRef.current = false
        setSearchClearArmed(false)
        if (!armed) return
        store.set({ searchHistory: 'clear' })
        searchHistoryStore.clearAll()
        setSearchHistoryRevision(previous => previous + 1)
        setHistoryOpen(false)
        showToast(t('settings.searchHistoryCleared'))
      }, [store, t, showToast])
      useEffect(() => () => {
        if (resetHoldTimerRef.current !== 0) clearTimeout(resetHoldTimerRef.current)
        if (searchClearTimerRef.current !== 0) clearTimeout(searchClearTimerRef.current)
      }, [])

      useEffect(() => {
        if (pageSearch === null || surface === null) return
        const content = surface.content
        const column = content.querySelector('[data-chat-flow]')
        if (!(column instanceof HTMLElement)) return
        const layer = document.createElement('div')
        layer.className = 'ts-page-hl-layer'
        layer.setAttribute('aria-hidden', 'true')
        column.appendChild(layer)
        let frame = 0
        const paint = () => {
          frame = 0
          const ranges = collectSearchRanges(content, pageSearch.query, pageSearch.mode)
          const columnBox = column.getBoundingClientRect()
          const parts = []
          for (const range of ranges) {
            for (const rect of range.getClientRects()) {
              if (rect.width <= 0 || rect.height <= 0) continue
              const mark = document.createElement('i')
              mark.className = 'ts-page-hl-mark'
              mark.style.left = `${rect.left - columnBox.left}px`
              mark.style.top = `${rect.top - columnBox.top}px`
              mark.style.width = `${rect.width}px`
              mark.style.height = `${rect.height}px`
              parts.push(mark)
            }
          }
          layer.replaceChildren(...parts)
        }
        const schedule = () => { if (frame === 0) frame = requestAnimationFrame(paint) }
        paint()
        const observer = new MutationObserver(schedule)
        observer.observe(content, {
          childList: true,
          subtree: true,
          characterData: true,
          attributes: true,
          attributeFilter: ['hidden', 'data-turn-process-hidden', 'open', 'data-chat-turn', 'data-chat-flow-kind'],
        })
        const resizeObserver = typeof ResizeObserver === 'function' ? new ResizeObserver(schedule) : null
        if (resizeObserver !== null) resizeObserver.observe(content)
        window.addEventListener('resize', schedule)
        return () => {
          if (frame !== 0) cancelAnimationFrame(frame)
          observer.disconnect()
          if (resizeObserver !== null) resizeObserver.disconnect()
          window.removeEventListener('resize', schedule)
          layer.remove()
        }
      }, [pageSearch, surface])

      const scrollToLatestBottom = useCallback(() => {
        cancelRestore()
        if (surface === null) return
        const reduce = typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
        surface.scroller.scrollTo({ top: surface.scroller.scrollHeight, behavior: reduce ? 'auto' : 'smooth' })
        if (latestTurn !== null) setActiveTurn(latestTurn)
        cancelHide()
        setPreviewTurn(null)
        holdSelection(3000)
      }, [surface, latestTurn, cancelHide, holdSelection, cancelRestore])

      const clearHoldToBottom = useCallback(() => {
        if (holdBottomTimerRef.current !== 0) {
          clearTimeout(holdBottomTimerRef.current)
          holdBottomTimerRef.current = 0
        }
        holdBottomStartRef.current = null
      }, [])

      const startHoldToBottom = useCallback((index, clientX, clientY) => {
        clearHoldToBottom()
        if (!settings.enabled || turnCount === 0 || index !== turnCount - 1) return
        holdBottomStartRef.current = { x: clientX, y: clientY }
        holdBottomTimerRef.current = setTimeout(() => {
          holdBottomTimerRef.current = 0
          holdBottomStartRef.current = null
          if (!dragRef.current) return
          dragRef.current = false
          setDragging(false)
          dragIndexRef.current = null
          lensDragStartRef.current = null
          scrollToLatestBottom()
        }, 1200)
      }, [clearHoldToBottom, scrollToLatestBottom, settings.enabled, turnCount])

      useEffect(() => {
        if (!settings.enabled) clearHoldToBottom()
      }, [settings.enabled, clearHoldToBottom])
      useEffect(() => () => clearHoldToBottom(), [clearHoldToBottom])

      const indexAt = useCallback((clientY) => {
        const element = trackRef.current
        if (element === null || turnCount === 0) return null
        if (turnCount === 1) return 0
        if (trackRectRef.current === null) trackRectRef.current = element.getBoundingClientRect()
        const box = trackRectRef.current
        const offset = clientY - box.top
        return clamp(Math.round((offset - 6) / pitch), 0, turnCount - 1)
      }, [turnCount, pitch])

      const runPointerMove = useCallback((clientY) => {
        cancelHide()
        const lensStart = lensDragStartRef.current
        if (lensStart !== null) {
          if (!lensStart.moved && Math.abs(clientY - lensStart.y) > 4) lensStart.moved = true
          if (!lensStart.moved) return
        }
        const index = indexAt(clientY)
        if (index === null) return
        if (dragRef.current) {
          dragIndexRef.current = index
          if (index !== hoverIndexRef.current) {
            hoverIndexRef.current = index
            activateIndex(index, { jump: false })
          }
          return
        }
        if (index === hoverIndexRef.current) return
        hoverIndexRef.current = index
        if (hoverTimerRef.current !== null) clearTimeout(hoverTimerRef.current)
        if (previewTurn !== null) {
          setPreviewTurn(turns[index].turn)
          return
        }
        const target = turns[index].turn
        hoverTimerRef.current = setTimeout(() => {
          if (hoverIndexRef.current === index) setPreviewTurn(target)
        }, HOVER_DELAY)
      }, [activateIndex, cancelHide, indexAt, previewTurn, turns])
      useEffect(() => { pointerMoveRef.current = runPointerMove }, [runPointerMove])

      const onPointerDown = useCallback((event) => {
        if (event.button !== 0) return
        if (event.target instanceof Element && event.target.closest('input, button, .ts-lens') !== null) return
        event.preventDefault()
        cancelRestore()
        cancelHide()
        holdSelection(1500)
        lensDragStartRef.current = null
        if (pointerRafRef.current !== 0) { cancelAnimationFrame(pointerRafRef.current); pointerRafRef.current = 0 }
        if (trackRef.current !== null) {
          trackRectRef.current = trackRef.current.getBoundingClientRect()
          trackRef.current.focus({ preventScroll: true })
        }
        dragRef.current = true
        setDragging(true)
        const index = indexAt(event.clientY)
        if (index !== null) {
          dragIndexRef.current = index
          activateIndex(index, { jump: false })
          startHoldToBottom(index, event.clientX, event.clientY)
        }
        try { event.currentTarget.setPointerCapture(event.pointerId) } catch { /* ignore */ }
      }, [activateIndex, cancelHide, cancelRestore, holdSelection, indexAt, startHoldToBottom])

      const onLensPointerDown = useCallback((event) => {
        if (event.button !== 0) return
        if (event.target instanceof Element && event.target.closest('button') !== null) return
        event.preventDefault()
        event.stopPropagation()
        cancelRestore()
        cancelHide()
        holdSelection(1500)
        if (trackRef.current !== null) trackRectRef.current = trackRef.current.getBoundingClientRect()
        dragRef.current = true
        setDragging(true)
        const index = indexAt(event.clientY)
        if (index !== null) dragIndexRef.current = index
        lensDragStartRef.current = { y: event.clientY, moved: false }
        startHoldToBottom(currentIndex === turnCount - 1 ? turnCount - 1 : -1, event.clientX, event.clientY)
        try { event.currentTarget.setPointerCapture(event.pointerId) } catch { /* ignore */ }
      }, [cancelHide, cancelRestore, currentIndex, holdSelection, indexAt, startHoldToBottom, turnCount])

      const onPointerMove = useCallback((event) => {
        const hold = holdBottomStartRef.current
        if (hold !== null
          && (Math.abs(event.clientX - hold.x) > 6 || Math.abs(event.clientY - hold.y) > 6)) {
          clearHoldToBottom()
        }
        lastPointerYRef.current = event.clientY
        if (pointerRafRef.current !== 0) return
        pointerRafRef.current = requestAnimationFrame(() => {
          pointerRafRef.current = 0
          const clientY = lastPointerYRef.current
          if (clientY !== null) pointerMoveRef.current?.(clientY)
        })
      }, [clearHoldToBottom])

      const endDrag = useCallback((event) => {
        clearHoldToBottom()
        if (!dragRef.current) return
        const lensStart = lensDragStartRef.current
        lensDragStartRef.current = null
        dragRef.current = false
        setDragging(false)
        lastPointerYRef.current = null
        if (pointerRafRef.current !== 0) { cancelAnimationFrame(pointerRafRef.current); pointerRafRef.current = 0 }
        try { event.currentTarget.releasePointerCapture(event.pointerId) } catch { /* ignore */ }
        const index = dragIndexRef.current
        dragIndexRef.current = null
        if (lensStart !== null && !lensStart.moved) return
        if (index !== null) void jumpTo(turns[index])
      }, [clearHoldToBottom, jumpTo, turns])

      const onPreviewHeaderPointerDown = useCallback((event) => {
        if (event.button !== 0) return
        if (event.target instanceof Element && event.target.closest('button, input') !== null) return
        event.preventDefault()
        event.stopPropagation()
        previewDragRef.current = { px: event.clientX, py: event.clientY, x: previewLeft, y: previewTop }
        previewDragPosRef.current = { x: previewLeft, y: previewTop }
        setPreviewDragPos({ x: previewLeft, y: previewTop })
        setPreviewDragging(true)
        try { event.currentTarget.setPointerCapture(event.pointerId) } catch { /* ignore */ }
      }, [previewLeft, previewTop])

      const onPreviewHeaderPointerMove = useCallback((event) => {
        const start = previewDragRef.current
        if (start === null) return
        const pos = {
          x: clamp(start.x + event.clientX - start.px, 8, Math.max(8, window.innerWidth - 328)),
          y: clamp(start.y + event.clientY - start.py, 10, Math.max(10, window.innerHeight - cardHeight - 10)),
        }
        previewDragPosRef.current = pos
        setPreviewDragPos(pos)
      }, [cardHeight])

      const endPreviewDrag = useCallback((event) => {
        if (previewDragRef.current === null) return
        previewDragRef.current = null
        setPreviewDragging(false)
        try { event.currentTarget.releasePointerCapture(event.pointerId) } catch { /* ignore */ }
        const pos = previewDragPosRef.current
        if (pos !== null) {
          store.set({ previewPos: pos })
          setPreviewDragPos(null)
        }
      }, [store])

      const moveBy = useCallback((delta) => {
        if (turnCount === 0) return
        const base = currentIndex < 0 ? turnCount - 1 : currentIndex
        const next = clamp(base + delta, 0, turnCount - 1)
        if (next === base) return
        cancelHide()
        activateIndex(next, { jump: true })
      }, [activateIndex, cancelHide, currentIndex, turnCount])

      const moveByRef = useRef(moveBy)
      useEffect(() => { moveByRef.current = moveBy }, [moveBy])

      const onKeyDown = useCallback((event) => {
        const target = event.target
        if (target instanceof HTMLElement && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return
        switch (event.key) {
          case 'ArrowUp': event.preventDefault(); moveBy(-1); break
          case 'ArrowDown': event.preventDefault(); moveBy(1); break
          case 'PageUp': event.preventDefault(); moveBy(-10); break
          case 'PageDown': event.preventDefault(); moveBy(10); break
          case 'Home': event.preventDefault(); cancelHide(); activateIndex(0, { jump: true }); break
          case 'End':
            event.preventDefault()
            if (currentIndex === turnCount - 1) scrollToLatestBottom()
            else { cancelHide(); activateIndex(turnCount - 1, { jump: true }) }
            break
          case 'Escape':
            setPreviewTurn(null)
            setSearchOpen(false)
            setHistoryOpen(false)
            setPageSearch(null)
            setSettingsOpen(false)
            break
          case 'Enter': if (!settingsOpen && !searchOpen) { setPreviewTurn(current === undefined ? null : current.turn) } break
          default: break
        }
      }, [activateIndex, cancelHide, current, currentIndex, moveBy, scrollToLatestBottom, searchOpen, settingsOpen, turnCount])

      useEffect(() => {
        if (!isPrimary) return
        const listener = (event) => {
          if (event.defaultPrevented || !engagedRef.current || !settings.enabled) return
          const target = event.target
          if (target instanceof HTMLElement
            && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) return
          if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End'].includes(event.key)) {
            event.preventDefault()
            const step = event.key === 'PageUp' ? -10 : event.key === 'PageDown' ? 10 : 0
            if (event.key === 'ArrowUp') moveByRef.current(-1)
            else if (event.key === 'ArrowDown') moveByRef.current(1)
            else if (event.key === 'Home') moveByRef.current(-100000)
            else if (event.key === 'End') {
              if (currentIndex === turnCount - 1) scrollToLatestBottom()
              else moveByRef.current(100000)
            }
            else moveByRef.current(step)
          }
        }
        window.addEventListener('keydown', listener)
        return () => window.removeEventListener('keydown', listener)
      }, [isPrimary, settings.enabled, currentIndex, turnCount, scrollToLatestBottom])

      const onSoundFile = useCallback((event) => {
        const file = event.target.files && event.target.files[0]
        event.target.value = ''
        if (!file) return
        if (file.size > SOUND_LIMIT) { showToast(t('sound.tooBig')); return }
        if (!/audio\/(wav|x-wav|mpeg|mp3)/i.test(file.type) && !/\.(wav|mp3)$/i.test(file.name)) {
          showToast(t('sound.badType'))
          return
        }
        const reader = new FileReader()
        reader.onerror = () => { showToast(t('sound.badType')) }
        reader.onload = () => {
          const dataUrl = String(reader.result)
          const probe = new Audio()
          let done = false
          const finish = (duration) => {
            if (done) return
            done = true
            store.set({
              sound: 'custom',
              customSound: { name: file.name, type: file.type, size: file.size, duration, dataUrl },
            })
            showToast(duration > 2 ? t('sound.duration') : t('sound.saved'))
          }
          probe.preload = 'metadata'
          probe.onloadedmetadata = () => { finish(Number.isFinite(probe.duration) ? probe.duration : 0) }
          probe.onerror = () => { finish(0) }
          setTimeout(() => { finish(0) }, 800)
          probe.src = dataUrl
        }
        reader.readAsDataURL(file)
      }, [showToast, store, t])

      const clearSound = useCallback(() => {
        store.set({ sound: 'tick', customSound: null })
        showToast(t('sound.cleared'))
      }, [showToast, store, t])

      const toggleMute = useCallback(() => {
        store.set({ sound: settings.sound === 'muted' ? (settings.customSound === null ? 'tick' : 'custom') : 'muted' })
      }, [settings.customSound, settings.sound, store])

      const soundClickTimer = useRef(null)
      const suppressSoundClickRef = useRef(false)
      const onSoundPointerDown = useCallback(() => {
        if (soundClickTimer.current === null) return
        clearTimeout(soundClickTimer.current)
        soundClickTimer.current = null
        suppressSoundClickRef.current = true
      }, [])
      const onSoundClick = useCallback(() => {
        if (suppressSoundClickRef.current) {
          suppressSoundClickRef.current = false
          return
        }
        if (soundClickTimer.current !== null) clearTimeout(soundClickTimer.current)
        soundClickTimer.current = setTimeout(() => {
          soundClickTimer.current = null
          if (fileRef.current !== null) fileRef.current.click()
        }, 300)
      }, [])
      const onSoundDouble = useCallback(() => {
        suppressSoundClickRef.current = false
        if (soundClickTimer.current !== null) { clearTimeout(soundClickTimer.current); soundClickTimer.current = null }
        toggleMute()
      }, [toggleMute])

      const onClickSoundRow = useCallback(() => {
        if (fileRef.current !== null) fileRef.current.click()
      }, [])

      const onColorDraftChange = useCallback((event) => {
        const value = event.target.value.trim()
        if (/^#?[0-9a-fA-F]{0,6}$/.test(value)) setColorDraft(value)
      }, [])
      const commitColor = useCallback(() => {
        const raw = colorDraft.startsWith('#') ? colorDraft : `#${colorDraft}`
        if (!HEX_COLOR.test(raw)) {
          showToast(t('settings.bgInvalid'))
          setColorDraft(settings.previewBg)
          return
        }
        store.set({ previewBg: raw.toLowerCase() })
        setColorDraft(raw.toLowerCase())
      }, [colorDraft, settings.previewBg, showToast, store, t])

      const anchor = h('span', { ref: anchorRef, style: { display: 'none' }, 'aria-hidden': true })
      if (!isPrimary || panelActive || surface === null || rect === null || rect.visible === false || turnCount === 0) {
        return h(React.Fragment, null, anchor)
      }

      const styleElement = h('style', { dangerouslySetInnerHTML: { __html: CSS } })
      const hiddenInput = h('input', {
        ref: fileRef, type: 'file', accept: '.wav,.mp3,audio/wav,audio/mpeg',
        className: 'ts-hidden-input', onChange: onSoundFile, 'aria-hidden': true, tabIndex: -1,
      })

      const toastElement = toast === null ? null : h('div', {
        className: 'ts-toast',
        style: { left: clamp(effectiveSide === 'right' ? railLeft - 300 : railLeft + 68, 8, Math.max(8, window.innerWidth - 276)), top: clamp(lensY + 22, 10, Math.max(10, window.innerHeight - 60)) },
        role: 'status',
      }, toast.text)

      if (!settings.enabled) {
        return h(React.Fragment, null,
          anchor,
          ReactDOM.createPortal(h(React.Fragment, null,
            styleElement,
            hiddenInput,
            h('button', {
              type: 'button',
              className: 'ts-tab',
              style: {
                top: railTop,
                left: effectiveSide === 'right' ? rect.right - (hostRail ? 62 : 22) : rect.left,
                transform: 'translateY(-50%)',
                borderRadius: effectiveSide === 'right' ? '9px 0 0 9px' : '0 9px 9px 0',
              },
              title: t('rail.enable'),
              'aria-label': t('rail.enable'),
              onClick: () => store.set({ enabled: true }),
            }, '»'),
            h('button', {
              type: 'button',
              className: 'ts-gear',
              style: {
                position: 'fixed',
                bottom: 'auto',
                marginLeft: 0,
                left: effectiveSide === 'right' ? rect.right - (hostRail ? 62 : 22) : rect.left,
                top: railTop + 24,
              },
              title: t('rail.settings'),
              'aria-label': t('rail.settings'),
              onClick: () => {
                store.set({ enabled: true })
                setSearchOpen(false)
                setHistoryOpen(false)
                setPageSearch(null)
                setSettingsOpen(true)
              },
            }, '⚙'),
          ), document.body),
        )
      }

      const rail = h('div', { ref: wrapRef, className: 'ts-wrap', style: { left: `${railLeft}px`, top: `${railTop}px`, transform: 'translateY(-50%)', height: `${wrapHeight}px` } },
        h('div', {
          ref: trackRef,
          className: 'ts-track',
          style: { height: `${railHeight}px`, marginTop: '22px' },
          tabIndex: 0,
          role: 'slider',
          'aria-orientation': 'vertical',
          'aria-label': t('rail.label'),
          title: currentIndex === turnCount - 1 ? t('rail.bottomHint') : undefined,
          'aria-valuemin': minTurn,
          'aria-valuemax': maxTurn,
          'aria-valuenow': current === undefined ? minTurn : current.turn,
          'aria-valuetext': current === undefined ? t('rail.label') : turnName(t, current.turn),
          'aria-busy': busy || undefined,
          onPointerDown,
          onPointerMove,
          onPointerUp: endDrag,
          onPointerCancel: endDrag,
          onPointerEnter: (event) => {
            engagedRef.current = true
            cancelHide()
            if (trackRef.current !== null) trackRectRef.current = trackRef.current.getBoundingClientRect()
            onPointerMove(event)
          },
          onPointerLeave: (event) => {
            clearHoldToBottom()
            hoverIndexRef.current = null
            lastPointerYRef.current = null
            if (hoverTimerRef.current !== null) { clearTimeout(hoverTimerRef.current); hoverTimerRef.current = null }
            if (insidePluginUi(event.relatedTarget)) return
            engagedRef.current = false
            if (!dragRef.current) scheduleHide()
          },
          onKeyDown,
          onFocus: () => { engagedRef.current = true; cancelHide(); if (current !== undefined) setPreviewTurn(current.turn) },
          onBlur: (event) => {
            if (event.relatedTarget instanceof Node
              && ((previewRef.current !== null && previewRef.current.contains(event.relatedTarget))
                || (wrapRef.current !== null && wrapRef.current.contains(event.relatedTarget)))) return
            engagedRef.current = false
            setPreviewTurn(null)
          },
        },
        h('span', { className: 'ts-line' }),
        h('i', { className: 'ts-end top', 'aria-hidden': true }),
        h(BaseTicks, { items: baseTicks }),
        h('i', { className: 'ts-end bottom', 'aria-hidden': true }),
        h('div', {
          className: `ts-hot${dragging ? ' dragging' : ''}`,
          style: { transform: `translateY(${activeY}px)` },
        }, ...hotTicks),
        ),
        h('button', {
          type: 'button',
          className: 'ts-bottom',
          title: t('rail.toBottom'),
          'aria-label': t('rail.toBottom'),
          onClick: scrollToLatestBottom,
          onPointerLeave: (event) => {
            if (insidePluginUi(event.relatedTarget)) return
            scheduleHide()
          },
        }, '⇣'),
        h('div', {
          className: `ts-lens${dragging ? ' dragging' : ''}${busy ? ' busy' : ''}`,
          style: {
            transform: `translateY(${activeY}px) translateY(-50%)`,
            left: effectiveSide === 'right' ? '-33px' : 'calc(100% - 2px)',
            '--grad': color.grad,
            '--g': color.glow,
          },
          title: currentIndex === turnCount - 1 ? t('rail.bottomHint') : t('rail.lens'),
          onPointerDown: onLensPointerDown,
          onPointerMove: (event) => { if (dragRef.current) onPointerMove(event) },
          onPointerUp: endDrag,
          onPointerCancel: endDrag,
          onPointerEnter: () => {
            engagedRef.current = true
            cancelHide()
            if (hoverTimerRef.current !== null) { clearTimeout(hoverTimerRef.current); hoverTimerRef.current = null }
            if (current !== undefined) {
              hoverIndexRef.current = currentIndex
              setPreviewTurn(current.turn)
            }
          },
          onPointerLeave: (event) => {
            clearHoldToBottom()
            if (insidePluginUi(event.relatedTarget)) return
            engagedRef.current = false
            scheduleHide()
          },
        },
        h('span', { className: 'ts-lens-num', 'aria-hidden': true }, current === undefined ? '' : String(current.turn)),
        ),
        h('button', {
          type: 'button',
          className: `ts-gear ts-find-toggle${searchOpen || pageSearch !== null ? ' on' : ''}`,
          title: t(searchOpen || pageSearch !== null ? 'search.exit' : 'search.find'),
          'aria-label': t(searchOpen || pageSearch !== null ? 'search.exit' : 'search.find'),
          'aria-pressed': searchOpen || pageSearch !== null,
          onClick: () => {
            engagedRef.current = true
            cancelHide()
            toggleSearch()
          },
          onPointerLeave: (event) => {
            if (insidePluginUi(event.relatedTarget)) return
            scheduleHide()
          },
        }, h(SearchIcon, { size: 13 })),
        h('button', {
          type: 'button',
          className: `ts-cap${busy ? ' busy' : ''}`,
          title: t('rail.pause'),
          'aria-label': t('rail.pause'),
          onClick: () => {
            engagedRef.current = false
            clearHoldToBottom()
            pendingRestoreRef.current = null
            cancelRestore()
            flushTurnMemory()
            if (latestTurn !== null) setActiveTurn(latestTurn)
            store.set({ enabled: false })
            setPreviewTurn(null)
            if (searchOpen) rememberSearch(searchQuery)
            setSearchOpen(false)
            setHistoryOpen(false)
            setPageSearch(null)
            setSettingsOpen(false)
          },
          onPointerLeave: (event) => {
            if (insidePluginUi(event.relatedTarget)) return
            scheduleHide()
          },
        }, '‖'),
        h('button', {
          type: 'button',
          ref: gearRef,
          className: 'ts-gear',
          title: t('rail.settings'),
          'aria-label': t('rail.settings'),
          onClick: () => {
            if (searchOpen) {
              rememberSearch(searchQuery)
              setSearchOpen(false)
              setHistoryOpen(false)
              setPageSearch(null)
            }
            setSettingsOpen(open => !open)
          },
          onPointerLeave: (event) => {
            if (insidePluginUi(event.relatedTarget)) return
            scheduleHide()
          },
        }, '⚙'),
      )

      const previewTitle = cardTurn === null || cardTurn === undefined ? t('search.title') : turnName(t, cardTurn)
      const searchHasQuery = searchNormalizeText(searchQuery).text !== ''
      const searchSnippet = searchResult === undefined ? null : searchBuildSnippet(searchResult.text, searchResult.marks)
      let searchBody = null
      if (searchOpen) {
        let searchContent
        if (!searchHasQuery) {
          searchContent = h('p', { className: 'ts-sr-empty' }, t('search.emptyHint'))
        } else if (searchResult === undefined || searchSnippet === null) {
          searchContent = h('p', { className: 'ts-sr-empty' }, t('search.noResults'))
        } else {
          const resultIsUser = searchResult.speaker === 'user'
          const resultDate = formatLocalDateTime(searchResult.time)
          searchContent = h('div', {
            className: 'ts-pv-section ts-sr-section',
            style: { '--who': resultIsUser ? pv.user : pv.agent },
          },
          h('div', { className: 'ts-pv-who' },
            h('span', { className: 'ts-pv-name' }, resultIsUser ? userLabel : agentLabel),
            resultDate === '' ? null : h('span', { className: 'ts-pv-date', title: resultDate }, `(${resultDate})`),
          ),
          h('p', { className: 'ts-sr-text', style: { fontSize: `${settings.fontSize}px` } },
            ...searchHighlightedNodes(searchSnippet.text, searchSnippet.marks)),
          )
        }
        searchBody = h('div', { className: 'ts-search-body' },
          h('input', {
            ref: searchInputRef,
            type: 'text',
            className: 'ts-sr-input',
            value: searchQuery,
            placeholder: t('search.placeholder'),
            'aria-label': t('search.input'),
            autoComplete: 'off',
            spellCheck: false,
            onFocus: () => { if (searchHistory.length > 0) setHistoryOpen(true) },
            onClick: () => { if (searchHistory.length > 0) setHistoryOpen(true) },
            onChange: (event) => {
              setSearchQuery(event.target.value)
              setSearchIndex(0)
              setHistoryOpen(false)
            },
            onBlur: () => {
              rememberSearch(searchQuery)
              setHistoryOpen(false)
            },
            onContextMenu: (event) => {
              setHistoryOpen(false)
              if (contextMenus === null || contextMenus === undefined || typeof contextMenus.open !== 'function') return
              event.preventDefault()
              event.stopPropagation()
              contextMenus.open({
                kind: 'turnSliderSearchInput',
                value: { sessionId: String(sessionId) },
              }, { x: event.clientX, y: event.clientY })
            },
            onKeyDown: (event) => {
              if (event.key === 'Escape' && historyOpen) {
                event.preventDefault()
                event.stopPropagation()
                setHistoryOpen(false)
                return
              }
              if (event.key !== 'Enter' || event.nativeEvent.isComposing) return
              event.preventDefault()
              stepSearch(event.shiftKey ? -1 : 1)
            },
          }),
          h('div', { className: 'ts-sr-bar' },
            h('div', { className: 'ts-sr-modes', role: 'group', 'aria-label': t('search.mode') },
              h('button', {
                type: 'button',
                className: searchMode === 'exact' ? 'on' : '',
                'aria-pressed': searchMode === 'exact',
                title: t('search.exactHint'),
                onMouseDown: (event) => event.preventDefault(),
                onClick: () => { rememberSearch(searchQuery); setSearchMode('exact'); setSearchIndex(0) },
              }, t('search.exact')),
              h('button', {
                type: 'button',
                className: searchMode === 'fuzzy' ? 'on' : '',
                'aria-pressed': searchMode === 'fuzzy',
                title: t('search.fuzzyHint'),
                onMouseDown: (event) => event.preventDefault(),
                onClick: () => { rememberSearch(searchQuery); setSearchMode('fuzzy'); setSearchIndex(0) },
              }, t('search.fuzzy')),
            ),
            h('button', {
              type: 'button',
              className: 'ts-sr-jump',
              title: t('search.jumpHint'),
              'aria-label': t('search.jump'),
              disabled: searchResult === undefined,
              onMouseDown: (event) => event.preventDefault(),
              onClick: jumpToSearchResult,
            }, t('search.jump')),
            searchResults.length === 0 ? null : h('span', { className: 'ts-sr-count' },
              t('search.position', { current: searchActiveIndex + 1, total: searchResults.length })),
          ),
          h('div', {
            className: 'ts-sr-result',
            role: 'region',
            'aria-label': t('search.title'),
            'aria-live': 'polite',
          }, searchContent),
        )
      }

      const preview = !searchOpen && previewItem === undefined ? null : h('div', {
        ref: previewRef,
        className: searchOpen ? 'ts-preview ts-search-card' : 'ts-preview',
        style: {
          left: `${previewLeft}px`,
          top: `${previewTop}px`,
          height: searchOpen ? `${searchCardHeight}px` : undefined,
          '--c': previewColor.bar,
          '--g': previewColor.glow,
          '--pv-bg': settings.previewBg,
          '--pv-ink': pv.ink,
          '--pv-muted': pv.muted,
          '--pv-grid': pv.grid,
          '--pv-head': pv.head,
          '--pv-border': pv.border,
          '--pv-danger': pv.ink === '#101820' ? '#C6283A' : '#FF7A86',
        },
        role: 'dialog',
        'aria-label': searchOpen ? t('search.title') : turnName(t, previewItem.turn),
        onPointerEnter: () => { previewHoverRef.current = true; engagedRef.current = true; cancelHide() },
        onPointerLeave: (event) => {
          previewHoverRef.current = false
          if (insidePluginUi(event.relatedTarget)) return
          engagedRef.current = false
          if (previewDragRef.current === null) scheduleHide()
        },
        onContextMenu: (event) => {
          if (contextMenus === null || contextMenus === undefined || typeof contextMenus.open !== 'function') return
          const text = selectedPreviewText()
          if (text === '') return
          event.preventDefault()
          event.stopPropagation()
          contextMenus.open({
            kind: 'turnSliderPreviewSelection',
            value: { sessionId: String(sessionId), text },
          }, { x: event.clientX, y: event.clientY })
        },
        onKeyDown: (event) => {
          if (event.key !== 'Escape') return
          event.preventDefault()
          event.stopPropagation()
          setPreviewTurn(null)
          setSearchOpen(false)
          setHistoryOpen(false)
          setPageSearch(null)
        },
      },
      h('div', {
        className: `ts-pv-head${previewDragging ? ' dragging' : ''}`,
        title: t('preview.move'),
        onPointerDown: onPreviewHeaderPointerDown,
        onPointerMove: onPreviewHeaderPointerMove,
        onPointerUp: endPreviewDrag,
        onPointerCancel: endPreviewDrag,
      },
        h('span', { className: 'ts-pv-dot' }),
        h('span', { className: 'ts-pv-title' }, previewTitle),
        h('button', {
          type: 'button',
          className: `ts-pv-pin${previewPinned ? ' on' : ''}`,
          title: previewPinned ? t('preview.unpin') : t('preview.pin'),
          'aria-label': previewPinned ? t('preview.unpin') : t('preview.pin'),
          'aria-pressed': previewPinned,
          onClick: togglePreviewPin,
        },
          h('img', {
            className: 'ts-pv-pin-img',
            src: previewPinned ? PIN_ACTIVE_SRC : PIN_INACTIVE_SRC,
            alt: '',
            draggable: false,
            'aria-hidden': true,
          }),
        ),
        h('div', { className: 'ts-pv-tools' },
          h('button', {
            type: 'button',
            className: `ts-pv-btn ts-pv-find${searchOpen || pageSearch !== null ? ' on' : ''}`,
            title: t(searchOpen || pageSearch !== null ? 'search.exit' : 'search.find'),
            'aria-label': t(searchOpen || pageSearch !== null ? 'search.exit' : 'search.find'),
            'aria-pressed': searchOpen || pageSearch !== null,
            onClick: () => toggleSearch(),
          }, h(SearchIcon, { size: 13 })),
          h('button', {
            type: 'button',
            className: 'ts-pv-btn ts-pv-step',
            title: t('search.previous'),
            'aria-label': t('search.previous'),
            disabled: !searchOpen || searchResults.length === 0,
            onClick: () => stepSearch(-1),
          }, '▲'),
          h('button', {
            type: 'button',
            className: 'ts-pv-btn ts-pv-step',
            title: t('search.next'),
            'aria-label': t('search.next'),
            disabled: !searchOpen || searchResults.length === 0,
            onClick: () => stepSearch(1),
          }, '▼'),
          h('button', { type: 'button', className: 'ts-pv-btn ts-pv-minus', title: t('preview.smaller'), 'aria-label': t('preview.smaller'), onClick: () => store.set({ fontSize: clamp(settings.fontSize - 1, FONT_MIN, FONT_MAX) }) }, '−'),
          h('span', { className: 'ts-pv-size' }, `${settings.fontSize}`),
          h('button', { type: 'button', className: 'ts-pv-btn', title: t('preview.larger'), 'aria-label': t('preview.larger'), onClick: () => store.set({ fontSize: clamp(settings.fontSize + 1, FONT_MIN, FONT_MAX) }) }, '+'),
          h('button', {
            type: 'button',
            className: `ts-pv-btn sound${settings.sound === 'muted' ? ' muted' : ''}`,
            title: t('preview.sound'),
            'aria-label': t('preview.sound'),
            'aria-pressed': settings.sound !== 'muted',
            onPointerDown: onSoundPointerDown,
            onClick: onSoundClick,
            onDoubleClick: onSoundDouble,
          }, '♪'),
        ),
      ),
      searchOpen ? searchBody : h('div', { className: 'ts-pv-body' },
        h('div', { className: 'ts-pv-section', style: { '--who': pv.user } },
          h('div', { className: 'ts-pv-who' },
            h('span', { className: 'ts-pv-name' }, userLabel),
            previewUserDate === '' ? null : h('span', { className: 'ts-pv-date', title: previewUserDateTitle }, `(${previewUserDate})`),
          ),
          previewItem.prompt === ''
            ? h('p', { className: 'ts-pv-text placeholder', style: { fontSize: `${settings.fontSize}px` } }, t('preview.noPrompt'))
            : h('p', { className: 'ts-pv-text', style: { fontSize: `${settings.fontSize}px` } }, previewItem.prompt),
        ),
        h('div', { className: 'ts-pv-section', style: { '--who': pv.agent } },
          h('div', { className: 'ts-pv-who' },
            h('span', { className: 'ts-pv-name' }, agentLabel),
            previewAgentDate === '' ? null : h('span', { className: 'ts-pv-date', title: previewAgentDateTitle }, `(${previewAgentDate})`),
          ),
          previewItem.response === ''
            ? h('p', { className: 'ts-pv-text placeholder', style: { fontSize: `${settings.fontSize}px` } }, t('preview.noResponse'))
            : h('p', { className: 'ts-pv-text', style: { fontSize: `${settings.fontSize}px` } }, previewItem.response),
        ),
      ),
      h('div', { className: 'ts-pv-foot' },
        h('span', null, t('preview.status', {
          sound: settings.sound === 'muted' ? t('settings.muted') : settings.sound === 'custom' ? t('settings.custom') : t('settings.default'),
          marker: settings.startMarker === 'show' ? t('settings.shown') : t('settings.hidden'),
          memory: settings.turnMemory === 'keep' ? t('settings.keep') : t('settings.clearMemory'),
        })),
      ),
      )

      const settingsCard = !settingsOpen ? null : h('div', {
        ref: settingsRef,
        className: 'ts-settings',
        style: { left: `${settingsLeft}px`, top: `${settingsTop}px` },
        role: 'dialog',
        'aria-label': t('settings.title'),
        onPointerDown: (event) => event.stopPropagation(),
        onPointerLeave: (event) => {
          if (insidePluginUi(event.relatedTarget)) return
          scheduleHide()
        },
        onKeyDown: (event) => {
          if (event.key !== 'Escape') return
          event.preventDefault()
          event.stopPropagation()
          closeSettings()
        },
      },
      h('div', { className: 'ts-set-head' },
        h('span', { className: 'ts-set-gear', 'aria-hidden': true }, '⚙'),
        h('span', { className: 'ts-set-title' }, t('settings.title')),
        h('button', { type: 'button', ref: settingsCloseRef, className: 'ts-set-close', title: t('settings.close'), 'aria-label': t('settings.close'), onClick: closeSettings }, '×'),
      ),
      h('div', { className: 'ts-set-row' },
        h('span', { className: 'ts-set-label' }, t('settings.position')),
        h('div', { className: 'ts-seg' },
          h('button', { type: 'button', className: settings.side === 'auto' ? 'on' : '', 'aria-pressed': settings.side === 'auto', onClick: () => store.set({ side: 'auto' }) }, t('settings.auto')),
          h('button', { type: 'button', className: settings.side === 'left' ? 'on' : '', 'aria-pressed': settings.side === 'left', onClick: () => store.set({ side: 'left' }) }, t('settings.left')),
          h('button', { type: 'button', className: settings.side === 'right' ? 'on' : '', 'aria-pressed': settings.side === 'right', onClick: () => store.set({ side: 'right' }) }, t('settings.right')),
        ),
      ),
      h('div', { className: 'ts-set-row' },
        h('span', { className: 'ts-set-label' }, t('settings.sound')),
        h('div', { className: 'ts-seg' },
          h('button', { type: 'button', className: settings.sound === 'tick' ? 'on' : '', 'aria-pressed': settings.sound === 'tick', onClick: () => store.set({ sound: 'tick' }) }, t('settings.default')),
          h('button', { type: 'button', className: settings.sound === 'custom' ? 'on' : '', 'aria-pressed': settings.sound === 'custom', onClick: onClickSoundRow }, t('settings.custom')),
          h('button', { type: 'button', className: settings.sound === 'muted' ? 'on' : '', 'aria-pressed': settings.sound === 'muted', onClick: () => store.set({ sound: 'muted' }) }, t('settings.muted')),
        ),
      ),
      settings.customSound === null ? null : h('div', { className: 'ts-set-row' },
        h('span', { className: 'ts-set-label' }, ''),
        h('span', { className: 'ts-file' }, settings.customSound.name),
        h('button', { type: 'button', className: 'ts-pv-btn', title: t('settings.choose'), 'aria-label': t('settings.choose'), onClick: () => { if (fileRef.current !== null) fileRef.current.click() } }, '…'),
        h('button', { type: 'button', className: 'ts-pv-btn', title: t('settings.clear'), 'aria-label': t('settings.clear'), onClick: clearSound }, '×'),
      ),
      h('div', { className: 'ts-set-row' },
        h('span', { className: 'ts-set-label' }, t('settings.bg')),
        h('input', {
          type: 'color',
          className: 'ts-color',
          value: settings.previewBg,
          'aria-label': t('settings.bg'),
          onChange: (event) => store.set({ previewBg: event.target.value.toLowerCase() }),
        }),
        h('input', {
          className: 'ts-text',
          value: colorDraft,
          maxLength: 7,
          spellCheck: false,
          placeholder: '#757575',
          'aria-label': t('settings.bg'),
          onChange: onColorDraftChange,
          onBlur: commitColor,
          onKeyDown: (event) => {
            if (event.key === 'Enter') { event.preventDefault(); commitColor() }
          },
        }),
      ),
      h('div', { className: 'ts-set-row' },
        h('span', { className: 'ts-set-label' }, t('settings.labels')),
        h('input', {
          className: 'ts-text ts-speaker',
          value: settings.userLabel,
          placeholder: t('preview.user'),
          maxLength: 16,
          style: { color: pv.user, '--who': pv.user },
          'aria-label': t('settings.user'),
          onChange: (event) => store.set({ userLabel: event.target.value.slice(0, 16) }),
        }),
        h('input', {
          className: 'ts-text ts-speaker',
          value: settings.agentLabel,
          placeholder: t('preview.agent'),
          maxLength: 16,
          style: { color: pv.agent, '--who': pv.agent },
          'aria-label': t('settings.agent'),
          onChange: (event) => store.set({ agentLabel: event.target.value.slice(0, 16) }),
        }),
      ),
      h('div', { className: 'ts-set-row' },
        h('span', { className: 'ts-set-label' }, t('settings.marker')),
        h('div', { className: 'ts-seg' },
          h('button', { type: 'button', className: settings.startMarker === 'show' ? 'on' : '', 'aria-pressed': settings.startMarker === 'show', onClick: () => store.set({ startMarker: 'show' }) }, t('settings.show')),
          h('button', { type: 'button', className: settings.startMarker === 'hide' ? 'on' : '', 'aria-pressed': settings.startMarker === 'hide', onClick: () => store.set({ startMarker: 'hide' }) }, t('settings.hide')),
        ),
      ),
      h('div', { className: 'ts-set-row' },
        h('span', { className: 'ts-set-label' }, t('settings.memory')),
        h('div', { className: 'ts-seg' },
          h('button', { type: 'button', className: settings.turnMemory === 'keep' ? 'on' : '', 'aria-pressed': settings.turnMemory === 'keep', onClick: () => store.set({ turnMemory: 'keep' }) }, t('settings.keep')),
          h('button', { type: 'button', className: settings.turnMemory === 'clear' ? 'on' : '', 'aria-pressed': settings.turnMemory === 'clear', onClick: () => store.set({ turnMemory: 'clear' }) }, t('settings.clearMemory')),
        ),
      ),
      h('div', { className: 'ts-set-row' },
        h('span', { className: 'ts-set-label' }, t('settings.previewPin')),
        h('button', {
          type: 'button',
          className: `ts-reset${resetArmed ? ' armed' : ''}`,
          title: t('settings.pinResetHint'),
          'aria-label': t('settings.pinResetHint'),
          onContextMenu: (event) => event.preventDefault(),
          onPointerDown: (event) => {
            if (event.button !== 0) return
            event.preventDefault()
            try { event.currentTarget.setPointerCapture(event.pointerId) } catch { /* ignore */ }
            startResetHold()
          },
          onPointerUp: () => {
            finishResetHold()
          },
          onPointerCancel: cancelResetHold,
          onLostPointerCapture: cancelResetHold,
          onKeyDown: (event) => {
            if (event.key !== ' ' && event.key !== 'Enter') return
            event.preventDefault()
            if (!event.repeat) startResetHold()
          },
          onKeyUp: (event) => {
            if (event.key !== ' ' && event.key !== 'Enter') return
            event.preventDefault()
            finishResetHold()
          },
          onBlur: cancelResetHold,
        }, t('settings.pinReset')),
      ),
      h('div', { className: 'ts-set-row' },
        h('span', { className: 'ts-set-label' }, t('settings.searchHistory')),
        h('div', { className: 'ts-seg' },
          h('button', {
            type: 'button',
            className: settings.searchHistory === 'remember' ? 'on' : '',
            'aria-pressed': settings.searchHistory === 'remember',
            title: t('settings.searchHistoryRememberHint'),
            onClick: () => {
              store.set({ searchHistory: 'remember' })
              showToast(t('settings.searchHistoryEnabled'))
            },
          }, t('settings.rememberSearch')),
          h('button', {
            type: 'button',
            className: `${settings.searchHistory === 'clear' ? 'on' : ''}${searchClearArmed ? ' armed' : ''}`,
            'aria-pressed': settings.searchHistory === 'clear',
            title: t('settings.searchHistoryClearHint'),
            'aria-label': t('settings.searchHistoryClearHint'),
            onContextMenu: (event) => event.preventDefault(),
            onPointerDown: (event) => {
              if (event.button !== 0) return
              event.preventDefault()
              try { event.currentTarget.setPointerCapture(event.pointerId) } catch { /* ignore */ }
              startSearchClearHold()
            },
            onPointerUp: finishSearchClearHold,
            onPointerCancel: cancelSearchClearHold,
            onLostPointerCapture: cancelSearchClearHold,
            onKeyDown: (event) => {
              if (event.key !== ' ' && event.key !== 'Enter') return
              event.preventDefault()
              if (!event.repeat) startSearchClearHold()
            },
            onKeyUp: (event) => {
              if (event.key !== ' ' && event.key !== 'Enter') return
              event.preventDefault()
              finishSearchClearHold()
            },
            onBlur: cancelSearchClearHold,
          }, t('settings.clearSearch')),
        ),
      ),
      h('button', { type: 'button', className: 'ts-remove', onClick: () => { if (!openPlugins()) showToast(t('settings.removeHint')) } }, t('settings.remove')),
      )

      let historyMenu = null
      if (historyOpen && searchOpen && settings.searchHistory === 'remember' && searchHistory.length > 0) {
        const input = searchInputRef.current
        const box = input === null ? null : input.getBoundingClientRect()
        if (box !== null && box.width > 0) {
          const width = Math.max(190, box.width)
          const count = Math.min(searchHistory.length, MAX_SEARCH_HISTORY)
          const height = Math.min(280, count * 29 + 44)
          const left = clamp(box.left, 8, Math.max(8, window.innerWidth - width - 8))
          const top = clamp(box.bottom + 4, 8, Math.max(8, window.innerHeight - height - 8))
          historyMenu = ReactDOM.createPortal(h('div', {
            ref: historyRef,
            className: 'ts-search-history',
            role: 'menu',
            'aria-label': t('search.historyLabel'),
            onPointerEnter: () => {
              previewHoverRef.current = true
              engagedRef.current = true
              cancelHide()
            },
            onPointerLeave: (event) => {
              previewHoverRef.current = false
              if (insidePluginUi(event.relatedTarget)) return
              engagedRef.current = false
              if (previewDragRef.current === null) scheduleHide()
            },
            style: {
              left: `${left}px`,
              top: `${top}px`,
              width: `${width}px`,
              '--pv-bg': settings.previewBg,
              '--pv-ink': pv.ink,
              '--pv-muted': pv.muted,
              '--pv-head': pv.head,
              '--pv-border': pv.border,
              '--pv-danger': pv.ink === '#101820' ? '#C6283A' : '#FF7A86',
            },
          },
          searchHistory.slice(0, MAX_SEARCH_HISTORY).map(entry => h('div', {
            key: entry,
            className: 'ts-history-row',
            role: 'none',
          },
          h('button', {
            type: 'button',
            role: 'menuitem',
            className: 'ts-history-item',
            title: entry,
            onMouseDown: (event) => event.preventDefault(),
            onClick: () => chooseSearchHistory(entry),
          }, entry),
          h('button', {
            type: 'button',
            role: 'menuitem',
            className: 'ts-history-delete',
            title: t('search.removeHistory'),
            'aria-label': t('search.removeHistory'),
            onMouseDown: (event) => event.preventDefault(),
            onClick: (event) => {
              event.stopPropagation()
              removeSearchHistoryEntry(entry)
            },
          }, '×'),
          )),
          h('button', {
            type: 'button',
            role: 'menuitem',
            className: 'ts-history-clear',
            onMouseDown: (event) => event.preventDefault(),
            onClick: clearSessionSearchHistory,
          }, t('search.clearHistory')),
          ), document.body)
        }
      }

      return h(React.Fragment, null,
        anchor,
        ReactDOM.createPortal(h(React.Fragment, null,
          styleElement,
          hiddenInput,
          ...markDots.map(dot => h('span', {
            key: dot.key,
            className: 'ts-mark',
            style: { left: `${dot.x}px`, top: `${dot.y}px`, background: dot.color, '--g': dot.glow },
            'aria-hidden': true,
          })),
          rail,
          preview,
          settingsCard,
          historyMenu,
          toastElement,
        ), document.body),
      )
    }

    return {
      inject: ['slots', 'locale'],
      apply(ctx) {
        const dicts = {}
        for (const locale of ['en', 'zh']) dicts[locale] = TEXT[locale]
        ctx.effect(() => {
          try {
            return ctx.locale.register('turnscrub', dicts)
          } catch {
            // A hot-reloaded generation may still own the namespace; reuse its dictionaries.
            return () => {}
          }
        }, 'turn-scrubber locale')
        const t = ctx.locale.bind('turnscrub')
        const store = createSettingsStore()
        let localeRevision = 0
        const localeListeners = new Set()
        ctx.effect(() => ctx.on('locale/change', () => {
          localeRevision += 1
          for (const listener of [...localeListeners]) listener()
        }), 'turn-scrubber locale refresh')
        const localeSubscribe = (listener) => {
          localeListeners.add(listener)
          return () => { localeListeners.delete(listener) }
        }
        const localeSnapshot = () => localeRevision
        const selectionSearch = { handler: null, clearHistoryHandler: null }
        let contextMenus
        try {
          contextMenus = ctx.get('contextMenus')
        } catch {
          contextMenus = undefined
        }
        if (contextMenus !== null && contextMenus !== undefined && typeof contextMenus.register === 'function') {
          ctx.effect(() => contextMenus.register({
            id: 'dsh-turn-slider.preview-selection-search',
            target: 'turnSliderPreviewSelection',
            order: 0,
            resolve(target) {
              const value = target && target.value
              if (value === null || value === undefined || typeof value.text !== 'string' || value.text.trim() === '') return []
              return [{
                id: 'dsh-turn-slider.find-selected-text',
                label: t('search.contextFind'),
                run: () => { if (typeof selectionSearch.handler === 'function') selectionSearch.handler(value) },
              }]
            },
          }), 'turn-slider selection search')
          ctx.effect(() => contextMenus.register({
            id: 'dsh-turn-slider.search-input-history',
            target: 'turnSliderSearchInput',
            order: 0,
            resolve(target) {
              const value = target && target.value
              if (value === null || value === undefined || typeof value.sessionId !== 'string') return []
              return [{
                id: 'dsh-turn-slider.clear-session-search-history',
                label: t('search.clearHistory'),
                danger: true,
                run: () => {
                  if (typeof selectionSearch.clearHistoryHandler === 'function') selectionSearch.clearHistoryHandler(value)
                },
              }]
            },
          }), 'turn-slider search input history')
        }
        const openPlugins = () => {
          try {
            const layout = ctx.get('layout')
            if (layout !== undefined && typeof layout.selectPanel === 'function') {
              layout.selectPanel('plugins')
              return true
            }
          } catch {
            // The Plugins panel is a convenience target; failure leaves the user in place.
          }
          return false
        }
        ctx.slots.inject('conversation.composer.dock', () => ctx.slots.register({
          name: 'conversation.composer.dock',
          id: 'turn-scrubber-seat',
          order: 60,
          label: () => t('rail.label'),
        }, (props) => h(TurnScrubber, {
          ...props,
          t,
          store,
          openPlugins,
          localeSubscribe,
          localeSnapshot,
          contextMenus,
          selectionSearch,
        })))
      },
    }
  },
})
