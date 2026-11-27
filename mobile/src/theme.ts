// Same palette and contrast as the web app. One light theme on purpose:
// field use is often outdoors in bright light.
export const color = {
  ink: '#10221b',
  muted: '#45584f',
  line: '#d5e2dc',
  surface: '#ffffff',
  canvas: '#f4f8f6',
  brand: '#0b6e4f',
  brandStrong: '#08573e',
  brandSoft: '#e3f3ec',
  warn: '#8a4b00',
  warnSoft: '#fff3df',
  danger: '#b42318',
  dangerSoft: '#fdecea',
};

// Every control is at least this tall.
export const TOUCH = 48;

export const type = {
  // Large text gets tighter tracking; body text stays at 0.
  largeTitle: { fontSize: 30, fontWeight: '700' as const, letterSpacing: -0.6, color: color.ink },
  title: { fontSize: 20, fontWeight: '700' as const, letterSpacing: -0.2, color: color.ink },
  body: { fontSize: 17, color: color.ink, lineHeight: 24 },
  muted: { fontSize: 15, color: color.muted, lineHeight: 21 },
  label: { fontSize: 15, fontWeight: '600' as const, color: color.ink },
};
