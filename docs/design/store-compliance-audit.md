# Store and platform compliance audit: ASHA Scribe phone app

Scope: `mobile/` (Expo SDK 58), iOS 26+ and Android 15–16+. ✅ done ·
⚠️ needs action before submission · ➖ not applicable.

## 1. Navigation and layout

| Rule | iOS | Android | Status |
|---|---|---|---|
| Back navigation | Native stack: top-left back button and left-edge swipe-back (system default) | System back and gesture back; `predictiveBackGestureEnabled: true` in `app.json` | ✅ |
| Bottom tabs, 3–5 destinations | 5: Home, Record, Visits, Follow-ups, Account. `NativeTabs` = system `UITabBar`: Liquid Glass, `minimizeBehavior="onScrollDown"` shrinks on scroll, SF Symbols | Same 5 via Material 3 `BottomNavigationView` with active indicator pill (`indicatorColor`), ripple, Material Symbols, labels always shown | ✅ |
| Legibility under glass | System tab bar handles contrast. Our own glass only carries text at ≥70% fill (tab bar on web 82%) | ➖ (opaque M3 bar) | ✅ |
| Safe areas / edge-to-edge | `SafeAreaView` top edges; `contentInsetAdjustmentBehavior="automatic"`; tab bar sits above the home indicator; no custom control in the bottom gesture zone | Edge-to-edge is always on in SDK 58; system bars come from `NativeTabs` + safe-area insets | ✅ |
| Touch targets | Controls ≥48 pt (`TOUCH`); segments 44 pt; ≥8 pt gaps | ≥48 dp; ≥8 dp gaps | ✅ |
| Orientation / large screens | `orientation: "default"`, `supportsTablet: true` → iPad Split View and Slide Over allowed | No portrait lock; content capped at 640 pt and centred on tablets and unfolded foldables | ✅ |

## 2. Screens

| Screen | Platform differences | States |
|---|---|---|
| Sign in | iOS password autofill (`textContentType`); Android autofill (`autoComplete`) | Error notice; privacy policy link before sign-in |
| Home | Large title; tab bar shrinks on scroll (iOS only) | Skeleton → data; error + Try again; empty "No visits yet" |
| Record | Keyboard dictation: iOS mic key vs Gboard mic. No microphone permission requested | Disabled Continue until text; error notice |
| Review and save | iOS: translucent system header (`headerBlurEffect`). Android: opaque M3 top bar, system back | Inline validation; Save disabled until confirmed |
| Visits | Same | Skeleton; error + retry; empty (no visits / no match) |
| Follow-ups | Segmented control falls back to wrapping chips when font scale > 1.3 | Skeleton; error + retry; empty per filter; Undo toast |
| Visit detail | iOS swipe-back; Android predictive back | Skeleton; error + retry |
| Account | Same | Delete flow: explain → password → confirm; wrong password shown inline |

## 3. Shared rules

| Rule | Implementation | Status |
|---|---|---|
| Explore before sign-up | Not possible: accounts are issued by the health programme and every screen holds programme data. Allowed under App Review 5.1.1(v) for apps limited to an organisation's members | ⚠️ see risks |
| Sign in with Apple | No third-party login offered, so not required (4.8) | ➖ |
| In-app account deletion | Account tab → Delete my account → password → `POST /api/v1/me/delete` → DB function `account_delete_self` erases name, email and password, closes the account, revokes all sessions, keeps programme visit records unlinked from the name | ✅ |
| Permissions | None. No camera, location, contacts, microphone or notifications; `android.permissions: []` | ✅ |
| Payments | No digital goods | ➖ |
| Tap feedback <400 ms | Press-in scale on every pressable; Android ripple; haptics on save and done | ✅ |
| Loading / empty / error | Skeletons, empty states with next step, offline message + Try again | ✅ |
| Contrast 4.5:1 | Ink #10221b and muted #45584f on white/canvas; white on brand #0b6e4f | ✅ |
| Dynamic Type / font scale | System font scaling on all text; no fixed-height text containers; segmented → chips at large sizes | ✅ (verify on device) |
| Screen reader labels | Tabs labelled; icon-only controls removed (sign-out moved to Account); headers marked; skeleton announced as Loading; backdrop hidden | ✅ |

## 4. Rejection risks to resolve before submission

| Risk | Store / rule | Action |
|---|---|---|
| Login wall with no reviewer access | Apple 2.1 / Google "App access" | Provide a demo worker account and a public HTTPS server in review notes |
| Server address field on sign-in | Apple 2.1 (incomplete / test build) | Ship a build with a fixed production URL and hide the field |
| "Prototype, synthetic data" wording | Apple 2.2 (beta/demo apps), Google "minimum functionality" | Remove for a production release; use TestFlight / internal testing until then |
| Health data | Apple 5.1.3, 1.4.1; Google Health apps policy and Data safety form | Privacy policy must cover health data; complete App Privacy labels and Data safety; state no diagnosis or medical advice |
| Distribution to one organisation | Apple 3.2 (Custom Apps / Apple Business Manager) | Consider Custom App distribution and Google managed Play for programme-only use |
| HTTP server URLs | Apple ATS, Android cleartext blocked | Production server must be HTTPS |
| Bundle ID / package | Both | `org.ashascribe.app` is a placeholder; register your own |

## 5. Not verified here

Built and tested as a web export at phone, tablet and landscape sizes (14/14
journey checks). Not yet run on physical devices: iOS 26 tab-bar shrink,
Android predictive back animation, TalkBack/VoiceOver passes, font-scale
200% on device, iPad Split View.

![Tablet](tablet-account.png) ![Landscape](landscape-home.png)
