# Liquid glass (phone app)

![Before and after](liquid-glass-board.png)

## Rule

Glass is for the **controls layer** that floats above content: the tab bar,
segmented controls, the "Task marked done" toast and iOS navigation headers.
Content (visit cards, follow-ups, stats) stays on solid cards so text keeps
full contrast outdoors. This follows Apple's guidance for Liquid Glass. No
Apple code or assets are used, only the system materials that Expo exposes.

## Files

| File | What it does |
|---|---|
| `mobile/src/components/Glass.tsx` | `Glass` surface, `Ambient` backdrop, `useReduceTransparency` |
| `mobile/src/components/ui.tsx` | `Screen` draws the backdrop; `Chips segmented` is the glass segmented control |
| `mobile/src/components/FollowUpItem.tsx` | `UndoBanner` is a dark glass toast |
| `mobile/src/app/(tabs)/_layout.tsx` | Floating glass tab bar |
| `mobile/src/app/_layout.tsx` | iOS headers use the system `systemChromeMaterialLight` blur |

## How `Glass` renders

| Platform | Material |
|---|---|
| iOS 26 and later | System Liquid Glass (`expo-glass-effect`, `GlassView`) |
| Older iOS, Android, web | Frosted blur (`expo-blur`) + 70% white fill + top-edge highlight |
| Reduce Transparency on | Solid white surface with a border |

Android's blur without a blur target falls back to a translucent fill, which
keeps scrolling smooth on low-end phones.

## Use

```tsx
import { Glass } from '../components/Glass';

<Glass radius={20} style={{ padding: 12 }}>…</Glass>        // light glass
<Glass radius={18} tint="rgba(16,34,27,0.82)">…</Glass>     // dark glass, white text
<Chips segmented label="Show" value={v} onChange={setV} options={[…]} />  // 2–4 options
```

Put text on glass only with a fill of 70% or more (the tab bar uses 82%), so
contrast stays at WCAG AA over any content scrolling behind it.

## Setup

Dependencies are in `mobile/package.json` (`expo-blur`, `expo-glass-effect`).
Both run in Expo Go; no native configuration is needed. Screens get 120 pt
bottom padding so the last item scrolls clear of the floating tab bar.

## Accessibility

- Reduce Transparency switches every glass surface to solid.
- Touch targets stay at 44–48 pt; the segmented control exposes radio roles.
- Dynamic Type: text uses React Native's default font scaling.
- The backdrop is hidden from screen readers.
