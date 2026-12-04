# PICKO — Authoritative Development Specification

**Version:** 1.0 | **Status:** Approved product direction; implementation not yet verified

**Assessment:** Task 4 — React Native Shopping List App

**Deadline:** Friday, 4 December 2026, 09:00 SAST

**Platform:** Android only. **Delivery:** source repository, README (including developer and user guides), standalone installable APK.

## 1. Authority and execution rules

This document consolidates all six design interviews and supersedes conflicting exploratory proposals. Implement autonomously with mandatory checkpoint reports. Attempt the complete vision only after mandatory functionality is stable. Do not ask for approval at every routine checkpoint; report evidence and continue if the gate passes. Stop expansion when a blocker threatens submission, preserve the last working state, and prioritise assessment compliance and APK delivery. Never claim tests, builds or device checks passed without executing them. Do not add excluded features. Inspect the existing workspace and any agent instructions before making changes; preserve unrelated work. Use compatible dependency versions for the installed Expo SDK and commit the lockfile. Do not expose signing credentials or secrets.

## 2. Product identity and research

**Name:** Picko. **Working tagline:** Pick it. Tick it. A playful offline-first shopping companion for students and young adults. Familiar interactions with distinctive moments; speed, organisation and enjoyment without unnecessary complexity. Budgeting was considered and explicitly excluded. Playfulness is controlled, not childish. No accounts or network dependency.

Research references: Bring! (https://www.getbring.com/) — product recognition; AnyList (https://www.anylist.com/lists) — categories, favourites, recurring items; Listonic (https://listonic.com/features) — organisation and sorting; OurGroceries (https://www.ourgroceries.com/) — reuse; Google Keep (https://keep.google.com/) — checklist simplicity. Adjacent references: Things 3 for hierarchy, Structured for progress, Finch for positive feedback, Apple Reminders for grouping, Clear for gestures, Splitwise for readable information (not budgeting). These are design references, not proof of unique features or measured competitor deficiencies. Discovery was desk research, not hands-on usability testing. Do not copy proprietary assets or interfaces.

## 3. Scope and precedence

P0: add/edit/delete items, positive integer quantities, purchased checkboxes, Redux actions/reducers, persisted data and hydration, feedback/errors, reducer and integration tests, developer and user documentation, installable APK. Basic accessibility in every stage.

P1: hybrid home, multiple lists, distinct Plan and Shop routes, add/edit sheets, inline quantities, categories with manual correction and custom categories, compatible duplicate merging, list name/accent/icon, visible deletion and swipe with undo, Sunshine Market, Pick Effect.

P2: Pick Basket, Pick Dock, full/partial trip completion, history and reuse, Pick Again (recency/frequency/favourites), built-in templates, search/filter/sort.

P3: remaining curated themes, contextual haptics, optional keep-awake, visual/motion polish, automated E2E if time permits.

Excluded: backend, accounts, cloud sync, AI, prices/budgeting, decimal quantities, units, notes, user-created templates, custom themes, manual backup/export/import, iOS release. Category is optional metadata, not an extra mandatory add-form field. Favourites live in Pick Again, not the item form.

## 4. Visual system

Hybrid art direction: soft playful minimalism for the functional UI, supermarket graphic motifs for brand accents, subtle neo-brutalism for selected CTAs/cards. Use Outfit, bundled locally; bold headings and wordmark, medium labels, regular content, tabular numerals where supported. Avoid thick borders and shadows on every row, excessive gradients, generic emoji as final illustrations, and oversized item cards. Expressive cards on Home; compact grouped rows in lists. The Pick mark is a bold checkmark in a slightly tilted rounded-square motif; final icon must work at launcher size and without text. The earlier sketch is conceptual, not a finished asset.

### Theme seeds (proposed exact token values)

| Theme | Background | Primary | Text | Surface | Accent |
|---|---|---|---|---|---|
| Sunshine Market (default) | #FFF8E7 | #FFD54F | #252820 | #FFFFFF | #F28C79 |
| Fresh Pick | #F7F9EF | #C5EB63 | #202C22 | #FFFFFF | #FFC46B |
| Tangerine Pop | #FFF4E9 | #FF884D | #30241F | #FFFFFF | #BDB1EB |
| Blueberry Club | #F7F5FF | #A9A9F5 | #26243C | #FFFFFF | #F4D967 |
| Night Market | #1C201C | #FFD54F | #F8F3E6 | #2B302B | #A8C99B |

Sunshine supporting colour #A8C99B. Define semantic background, surface, surfaceMuted, primary, onPrimary, text, textSecondary, border, success, onSuccess, warning, danger, focus and overlay tokens for every theme. Verify contrast (aim 4.5:1 normal text, 3:1 large text and meaningful controls); adjust secondary tokens when necessary. Do not use pale green alone to convey purchased state. Curated list accents and category tint chips remain subordinate to global theme; no arbitrary colour picker. Proposed spacing grid 4/8/12/16/24/32 dp; radii 8/12/16/24 dp; touch targets at least 48 dp; respect safe areas and font scaling. Use consistent stroke widths and local vector assets. All themes share components and layouts.

## 5. Navigation and screen contracts

Expo Router, hybrid navigation. Global Pick Dock offers labelled Home, Lists, History; Settings accessible from Home; Pick Again and Templates accessible contextually. The dock must not cover scrolling content, keyboard or system gestures. Use native back semantics, modal dismissal and route validation. No dead placeholder actions in delivered build.

| Screen | Required content and behaviour |
|---|---|
| Home | Brand header, settings, active or last-used list hero, adaptive prominent Pick Basket, resume action, other list cards, Pick Again preview, create-list FAB; meaningful empty state |
| Lists | All lists, create, open, rename, choose curated icon/accent, confirm deletion; search if implemented |
| Create/edit list sheet | Required trimmed name, curated icon/accent, validation, cancel/save |
| Plan | List title, grouped items, editable quantities, visible edit/delete, search/filter/sort, add FAB, Start shopping; checkbox available so assessment flow does not require history |
| Shop | Same Redux items; compact basket and exact progress, large checkbox, remaining groups and purchased section, add FAB, accessible edit/delete via row controls or sheet, Finish shopping, back to Plan without losing state |
| Add/edit item sheet | Name and quantity only as primary inputs, optional category override, save/cancel, Add another retains sheet and keyboard; inline errors; no units/notes/prices |
| Categories | Default categories, create/rename/delete custom categories, manual correction; reassign deleted category items to Other |
| Templates | Built-in Weekly groceries, Student essentials, Household supplies, Personal care; create independent editable list; no custom template editor |
| History | Chronological illustrated trip cards, full/partial status, counts, date, immutable item details; reuse creates independent unchecked list |
| Pick Again | Recent/frequent/favourite products, selection and explicit target list, add selected, empty state; favourites managed here |
| Completion | Full-screen illustrated celebration after explicit finish; accurate full/partial messaging; retain/reset/carry forward/fresh copy options |
| Settings | Five themes, haptics toggle, reduced motion (system/default), optional keep-awake, About; confirmed history clearing if implemented; no export/import |

Home FAB creates a list; Plan/Shop FAB adds an item. Accessible labels must indicate which. Deep links or deleted list IDs show a recoverable not-found state. Empty lists cannot start or finish a trip. Avoid adding onboarding that obstructs first use.

## 6. Domain behaviour

### Items and categories

Name: trimmed non-empty string. Quantity: positive safe integer; reject zero, negatives, decimals, NaN, infinity and unsafe integer overflow. Default quantity 1; minus disabled at 1; permit direct integer entry for larger quantities. Use practical input limits documented in README if chosen. Stable unique IDs and timestamps generated outside reducers. Editing a purchased item's quantity/name preserves purchased state unless explicitly changed; if edit collides with compatible unchecked item, apply same merge rules and feedback. Proposed safety refinement: do not auto-merge checked rows, and do not merge across distinct categories when manually assigned. Normalise names with whitespace collapse, trim and case-insensitive comparison, never fuzzy match. Same list + matching normalised name + compatible category + both unchecked -> merge quantities; keep checked and new unchecked items separate. Guard overflow and show error without changing state. Preserve canonical display name and category. Do not silently discard edits.

Use offline product dictionary with South African examples (maize meal, samp, rooibos, bread, milk, dishwashing liquid). Default categories: Produce, Dairy & eggs, Bakery, Meat & fish, Pantry, Drinks, Frozen, Household, Personal care, Snacks, Other. Unknown items use Other; manual category selection overrides suggestion and is remembered for future matching names. Custom category names must be nonempty and unique case-insensitively; built-in Other cannot be deleted. Historical snapshots preserve category name even after deletion. No external catalogue required.

### Search and sort

Search case-insensitively by name; category and purchased-state filters combine; sorting options include default/insertion order, name, category and quantity. Grouping keeps purchased section separate in Shop. Filtering must never alter actual Redux item records or total progress. Show clear/reset controls and distinguish empty list from no matches.

### Delete and undo

Visible delete affordance in Plan, accessible in Shop via editing controls, plus swipe using Gesture Handler. Swiping reveals delete; avoid accidental full-swipe deletion unless undo is reliable. Both routes use same action. Undo restores item ID, quantity, purchased state, category and original ordering when valid. Proposed 5-second undo window; support successive deletes without restoring wrong records; handle collisions with intervening edits safely. Undo is transient, not persisted; deletion is persisted immediately. Confirm entire-list deletion, cascade live items/session, retain history, repair active list pointer. Confirm clearing all history.

### Shopping lifecycle

Start shopping creates a durable session with ID and startedAt; resume an existing session rather than creating another. Plan and Shop use same item state. Marking purchased changes Redux immediately, animates check, then relocates row without scroll jumps or accidental taps. Unpick is reversible. Progress = purchased entries / total entries, never quantity sum; empty = 0%. Checking last item enables ready-to-finish state but does not archive. Finish explicitly; partial completion requires confirmation. Archive exactly one snapshot per session, atomically with closing session, before displaying completion. Guard double taps and repeated route entry. Use full-screen celebration for completed trips; partial trip uses same illustrated summary with accurate, non-punitive wording. Dismiss/retain is safe default, and post-trip options never modify history. Retain keeps flags; Reset clears flags; Carry forward keeps unchecked entries only after explicit choice; Fresh copy creates independent unchecked list with new IDs. If new trip begins on a retained fully checked list, offer reset or review rather than automatically recording purchases again. Interruption, backgrounding and relaunch restore durable session and progress. No claims of partial quantity purchases: checkbox refers to whole item entry.

### Pick Again and history

Snapshot contains list name, icon, accent, session ID, started/completed times, and independent items with name, quantity, category name and purchased flag. Store no mutable live-item references. Historical reuse copies entries with fresh IDs, unchecked; missing categories fall back to Other. Pick Again derives recency and frequency from purchased entries of finished trips only, grouping by normalised name; count each trip once per name and use latest purchased quantity (or summed same-name quantities within that trip). Favourites are a separate durable collection. Deterministic ordering: favourites first, then frequency, then recency, then name; exclude names already present as unchecked entries from suggestions or clearly offer merge. No AI. Explicit list target and confirmation feedback. History may be cleared only by deliberate user action; do not silently prune. Document storage limitations.

## 7. Signature experiences

**Pick Effect:** immediate state change, restrained check drawing/scale (approximately 120–220 ms), one contextual haptic if enabled, settle then regroup. Avoid blocking, delayed data updates, and multiple haptics for one action. Cancel stale animations during rapid toggles. Reduced motion bypasses decorative movement. **Pick Basket:** prominent Home, compact Shop, expanded completion. Actual product illustrations when known; category/generic geometric fallback. Deterministic slots, approximately 8–10 objects maximum; fullness reflects percentage even for very long lists. Exact count always visible; no random rearrangement or per-render randomness. Accessible progress label; decorative SVG hidden from screen readers. **Pick Dock:** context-specific labelled controls, stable add-button position, safe-area and keyboard handling; Home tabs vs Plan search/filter/start vs Shop search/finish. **Pick Again:** local history/frequency/favourites as above. **Completion:** expressive full-screen illustration, one short celebration (~500–800 ms maximum as a design target), no forced wait; reduced motion uses static art. Everyday transitions remain minimal. Haptics settings toggle recommended and retained for accessibility; keep-awake only on active Shop screen when enabled, released on blur/unmount/background as applicable.

## 8. Technical stack

React Native + Expo + TypeScript, Android. Redux Toolkit configureStore/createSlice/createEntityAdapter/createSelector; React Redux typed hooks. Expo Router. AsyncStorage custom adapter and listener middleware. React Native StyleSheet + semantic tokens. React Native SVG, Reanimated and Gesture Handler where needed. Expo Haptics, Keep Awake, Font (local Outfit files), Lucide React Native. Jest/jest-expo, React Native Testing Library, optional Maestro or compatible Android E2E tooling. Use Expo-compatible versions and verify native build early. No unnecessary framework or networking library.

### Suggested structure

```
app/_layout.tsx
app/index.tsx
app/lists/index.tsx
app/lists/[id]/plan.tsx
app/lists/[id]/shop.tsx
app/history/...
app/pick-again/...
app/templates/...
app/settings/...
src/store/{store,hooks,middleware}.ts
src/features/{lists,items,categories,shopping,history,favourites,preferences}/
src/components/{ui,feedback,navigation,illustrations}/
src/design/{tokens,typography,spacing,themes}/
src/persistence/{storage,hydration,migrations}.ts
src/data/{templates,productDictionary}.ts
src/utils/
assets/
tests/
docs/DEVELOPMENT_SPEC.md
README.md
```

Feature modules own business logic and selectors; shared components own styling primitives. Route components compose features, not storage logic. Suggested components: AppText, AppButton, AppInput, AppSheet, PickCheckbox, QuantityStepper, ShoppingItemRow, ListCard, CategoryHeader, PickBasket, PickDock, UndoSnackbar, EmptyState. Use accessible RN properties (accessibilityRole, accessibilityLabel, accessibilityState, accessibilityHint where relevant), not web-only ARIA assumptions.

## 9. Redux contracts

Redux is authoritative for durable shopping data. Use normalized `{ids, entities}` collections for lists/items/categories and optionally history/favourites. Keep transient sheet input, gesture state and animation local. Derived progress, filtered lists and suggestions use memoised selectors, never duplicate durable state. Reducers pure; IDs, timestamps, effects and persistence outside reducers. Use typed commands/thunks to validate cross-slice operations, then dispatch a single shared domain event consumed by relevant slices so cascade deletion, finish snapshot/session closing and copying are atomic at store level. Avoid listener-based multi-action intermediate inconsistent states. Serialisable values only.

```ts
interface ShoppingList { id: string; name: string; accentId: string; iconId: string; createdAt: string; updatedAt: string; activeSessionId: string | null }
interface ShoppingItem { id: string; listId: string; name: string; quantity: number; categoryId: string; purchased: boolean; createdAt: string; updatedAt: string; purchasedAt: string | null; order: number }
interface Category { id: string; name: string; iconId: string; colorToken: string; isCustom: boolean }
interface ShoppingSession { id: string; listId: string; startedAt: string }
interface TripItemSnapshot { name: string; quantity: number; categoryName: string; purchased: boolean }
interface ShoppingTrip { id: string; sessionId: string; sourceListId: string; listName: string; accentId: string; iconId: string; startedAt: string; completedAt: string; items: TripItemSnapshot[] }
interface Favourite { id: string; normalizedName: string; name: string; quantity: number; categoryId: string }
type ThemeId = 'sunshine' | 'fresh' | 'tangerine' | 'blueberry' | 'night';
interface Preferences { themeId: ThemeId; hapticsEnabled: boolean; reduceMotion: boolean | 'system'; keepScreenAwake: boolean }
```

Slices: lists (entities, active/last-used ID); items (entities); categories (entities + overrides); shopping (sessions); history (snapshots); favourites; preferences. Hydration/status may use separate nonpersisted state. Required public domain actions include create/update/delete list, add/edit/delete/restore item, increment/decrement quantity, toggle purchased, set category, create/update/delete custom category, start/resume/finish trip, reset/carry/duplicate list, reuse history, instantiate template, add/remove favourite, update preferences, hydrate. Selectors: itemsByList, remaining/purchased, grouped/filtered/sorted, progress, active session, basket slots, recent/frequent/favourite suggestions. Ensure referential integrity and stable ordering. Names, quantities and IDs validated at UI and domain boundary. Use a single action for bulk add or reuse to reduce writes.

## 10. Persistence

Custom AsyncStorage adapter; versioned envelope `{version, savedAt, data}`. Persist durable slices only. Hydrate and validate before rendering editable application and enabling writes. Missing storage -> valid initial state with default categories/themes and no fake shopping history. Distinguish missing data from failed read or corrupt data. On read error/corruption, do not overwrite original; offer retry and explicitly confirmed recovery/reset. Validate entity relationships, safe quantities, known theme and built-in categories; migrate known prior versions via pure functions; refuse unknown newer schema safely. Persist on durable change, promptly, with serialised/coalesced writes so stale snapshots cannot overwrite newer ones. Flush pending writes on background best effort; no guarantee against abrupt OS termination before storage completes. Display save failure and retry; never falsely claim persistence. For history growth, monitor serialized size; use a versioned segmented approach if necessary rather than silently dropping trips. Test actual device restart and offline launch. No manual export/restore UI.

## 11. Verification matrix

| Requirement | Minimum evidence |
|---|---|
| Add/edit/delete | Reducer and real-store UI integration tests; manual Android flow |
| Quantity | Positive integer validation, limits, overflow, duplicate merge and checked/unpicked separation tests |
| Purchased | Toggle/unpick, progress derives correctly, rapid taps, checked row accessible state |
| Persistence | Hydration gate, write ordering, malformed state, storage failure, app relaunch with correct data |
| Multiple lists | Isolation, cascade delete, active ID repair, history retained |
| Categories | Suggestion, unknown fallback, manual override, custom deletion |
| Undo | Restore original fields/order, multiple deletes, list deletion conflict |
| Shopping | Resume after kill/relaunch; full/partial finish; double-finish idempotency; no automatic archive; carry/reset/retain/copy |
| History | Snapshot independence, reuse unchecked, favourites and deterministic suggestions |
| UI | Sheets and keyboard, search/filter/sort, empty states, navigation/back, theme contrast and no clipped text |
| Accessibility | TalkBack checks, 48dp targets, labels/roles/checked state, font scaling, reduced motion, haptics toggle |
| Device | Airplane mode, no Metro, APK install and cold launch, screen-awake releases correctly |

Use Jest reducer/domain tests and RNTL integration tests with a fresh real Redux store per test; mock native storage/haptics at boundary only. Test actual middleware persistence with fake adapter including delayed writes. Run typecheck, lint (if configured), automated tests and Expo dependency diagnostics at gates. Optional E2E covers create list -> add/edit/check -> relaunch -> finish -> reuse; E2E is optional but mandatory integration tests are not. Record exact commands, pass/fail counts, environment, known limitations. Never report unexecuted checks as passed.

## 12. Implementation gates and submission strategy

| Gate | Work | Pass criteria |
|---|---|---|
| 0 | Inspect workspace and dependency setup; initialise Expo/Android; Redux and base tokens | App launches, store wired, versions compatible, APK build path assessed |
| 1 | P0 single-list or default-list flow, CRUD, checkboxes, quantities, feedback, persistence | Mandatory flows work, real-store tests pass, restart verified, README includes setup/user guide; produce first standalone APK as early as feasible |
| 2 | P1 Home, multiple lists, Plan/Shop, sheets, categories, merging, undo, personalisation | Core regressions pass, shared state across modes, no broken routes, Android smoke test |
| 3 | P2 finish lifecycle, snapshots, reuse, templates, search, Pick Again, basket/dock | Full and partial trip tests pass, history independent, progress accurate, no duplicate snapshots |
| 4 | P3 themes, haptics, awake, animation polish, E2E if feasible | Theme readability, accessibility, lifecycle and performance checked; core suite remains green |
| 5 | Freeze and package | Fresh install release-style APK offline without Metro; verify persistence, README, repository clean and reproducible, final test report |

Gate 1 is the assessment safety net. Build/install early; reserve sufficient time before Friday 09:00 for final packaging. Do not prioritise optional features over a working APK. If a gate fails, fix or revert to verified state before proceeding. Optional features may be omitted with honest report; no visible nonfunctional placeholders. No claim that any gate has already passed.

### Mandatory checkpoint report format

- Gate number and status (PASS / FAIL / BLOCKED / NOT RUN).
- Implemented features and files changed; decisions/deviations and why.
- Actual commands executed and concise test/build results.
- Manual device observations or explicitly not tested.
- Remaining defects, risk to assessment, next action, commit hash if available.

Continue autonomously after passing; if blocked by credentials/device access, report the blocker, complete independent safe work and do not invent evidence. Keep checkpoint commits small and reversible. Do not force-push or publish secrets.

## 13. Packaging and documentation

README must cover purpose, screenshots if available, prerequisites, exact install/start commands, Android testing, build commands, Redux architecture, storage behaviour/limitations, feature list, developer setup, user guide (create list, add/edit/delete, quantities, checking, shopping, history, settings as implemented), tests/results and known omissions. Include dependency lockfile and reproducible scripts. No fabricated screenshots/test results. Use a non-development APK profile, for example `distribution: internal`, `android.buildType: apk`, `developmentClient: false` in EAS config; choose local release build if cloud access unavailable and Android toolchain configured. EAS example command `npx eas-cli build --platform android --profile preview` after setup; signing/account access may be required. Verify APK on actual Android or emulator with Metro stopped and network disabled. Record tested build hash/version. Do not publish to Play Store. Deliver repository link and APK file or accessible download link; do not commit secrets or signing keystores. README is mandatory even if separate guides are omitted.

## 14. References and decisions still subject to implementation verification

- https://redux.js.org/toolkit/api/createEntityAdapter
- https://redux.js.org/toolkit/api/createListenerMiddleware
- https://redux.js.org/usage/writing-tests
- https://docs.expo.dev/build-reference/apk/
- https://docs.expo.dev/build/eas-json/
- https://react-native-async-storage.github.io/async-storage/

Approved choices are fixed; exact semantic token adjustments, animation timings, undo window, sort order, category conflict handling, session safeguards, directory details and checkpoint mechanics above are engineering defaults proposed to resolve ambiguities. Change them only for demonstrated usability, compatibility or correctness reasons and document deviations. No implementation, device testing, APK build or trademark clearance has been performed as part of this specification.
