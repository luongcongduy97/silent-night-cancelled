// Hand-written SVG icons (no icon font, no emoji: they look the same on every machine).
const S = (b, v = '0 0 48 48') => `<svg viewBox="${v}" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${b}</svg>`;
export const ICON = {
  window: S('<rect x="9" y="7" width="30" height="34" rx="2"/><path d="M24 7v34M9 24h30"/><path d="M15 15l4 4M29 15l4 4" stroke-width="2.4"/>'),
  log: S('<path d="M24 5c2 7 10 9 10 18a10 10 0 0 1-20 0c0-4 2-6 4-8 0 3 1 5 3 5 3 0 1-8 3-15z" fill="#ffb02e" stroke="#ff7a1f"/><path d="M8 42l32-7M8 35l32 7"/>'),
  gift: S('<rect x="8" y="20" width="32" height="21" rx="2"/><path d="M6 20h36M24 20v21M24 19c-9 0-13-3-11-8 3-5 10 0 11 8zM24 19c9 0 13-3 11-8-3-5-10 0-11 8z"/>'),
  snip: S('<circle cx="13" cy="36" r="5.5"/><circle cx="35" cy="36" r="5.5"/><path d="M16 31L32 7M32 31L16 7"/>'),
  deer: S('<path d="M17 24c0-6 14-6 14 0l-2 13c-1 5-9 5-10 0z"/><path d="M18 20c-5-2-8-6-8-13M11 13H5M30 20c5-2 8-6 8-13M37 13h6"/><circle cx="24" cy="38" r="3" fill="currentColor"/>'),
  carrot: S('<path d="M19 17c-5 7-9 16-11 23 7-2 16-6 23-11 5-8-5-18-12-12z" fill="#ff8a2b"/><path d="M29 19c0-7 3-11 8-13M29 19c6 0 10-2 13-7M29 19l11-11"/>'),
  pause: S('<path d="M17 12v24M31 12v24" stroke-width="6"/>'),
  sound: S('<path d="M8 19v10h7l9 8V11l-9 8z" fill="currentColor"/><path d="M31 18c3 3 3 9 0 12M36 13c6 6 6 16 0 22"/>'),
  music: S('<path d="M18 36V12l20-4v24"/><circle cx="13" cy="36" r="5" fill="currentColor"/><circle cx="33" cy="32" r="5" fill="currentColor"/>'),
  asleep: S('<circle cx="24" cy="25" r="17"/><path d="M13 23c2 3 6 3 8 0M27 23c2 3 6 3 8 0"/><ellipse cx="24" cy="33" rx="3" ry="2.4"/>'),
  stirring: S('<circle cx="24" cy="25" r="17"/><path d="M13 23c2 3 6 3 8 0"/><circle cx="31" cy="23" r="2.4" fill="currentColor"/><path d="M19 33h10M26 15l9-2"/>'),
  awake: S('<circle cx="24" cy="25" r="17"/><circle cx="17" cy="22" r="4"/><circle cx="31" cy="22" r="4"/><path d="M18 35c3-4 9-4 12 0"/>'),
};
