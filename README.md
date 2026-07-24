# NEOM Angular Assessment

Take-home submission for the mid/senior Angular role. Two parts: a products page where four categories load and fail independently, and a directory search that has to stay fast over 8,000 records. I built both the way I'd actually ship them, not as a demo that only works on the happy path.

## Setup and run

Requires Node 22 (see `.nvmrc`).

```bash
npm install
npm start          # dev server on http://localhost:4200
npm run build       # production build to dist/
npm test            # Karma/Jasmine, watch mode
npm run test:ci     # Karma/Jasmine, single run
npm run lint         # ESLint
npm run format:check # Prettier check
```

## Task 1: products gallery

Four category endpoints (Electronics, Apparel, Home, Sports) are mocked with `of(payload).pipe(delay(n))` at 400/900/1600/2300ms. Home is the one wired to fail with `throwError` — I picked it more or less arbitrarily, the point was just to make sure a real failure path exists and actually runs on every load, not something you only see if you go poking at the code.

The reason it's `merge` and not `forkJoin`: `forkJoin` waits for every source to complete before emitting anything, which means the whole page waits for the slowest category (2300ms) even though Electronics is ready at 400ms. That defeats the point of showing results as they arrive. `merge` subscribes to all four streams at once and emits from whichever resolves first, so each category section updates independently as its own request lands.

Each category stream is mapped into a `{ status, category, products | message }` result and wrapped in its own `catchError`, so a failure in one category becomes a normal `error` value on that stream rather than an error notification on the merged one. Without the per-stream `catchError`, one failing category would terminate the entire `merge` and silently kill the other three, which is the actual bug this design is protecting against. The `scan` operator folds each incoming result into a `ProductsViewModel` keyed by category, so the template only ever reads the latest accumulated state, never touches the raw stream, and the state persists across the four separate emissions.

Retry is per-category: each category has its own `Subject<void>`, and `retryCategory()` pushes to it. That subject drives a `switchMap` back into the fetch, so retrying Home re-runs only the Home request and leaves the other three where they are.

The loading overlay is a request counter (`LoadingService`), not a boolean. Every simulated request calls `increment()` before it starts and `decrement()` inside `finalize()`, which runs on both the success and error paths. That's what guarantees the overlay clears even when a request fails outright — a plain `isLoading = true/false` pair driven from `next`/`error` handlers is easy to get wrong on the error branch; a counter with `finalize` fixes the class of bug rather than one instance of it.

Each category renders skeleton placeholders while pending, a Material card grid on success, and an inline error panel with a retry button on failure — all via one `@switch` on the category's status, no manual subscriptions in the component. `ProductsFeedService` is provided per-route (not `providedIn: 'root'`) so navigating back into the page starts the whole progressive-loading sequence again rather than replaying a cached result.

Forty cards per category, unpaginated, was never going to be it — that's a wall of cards nobody scrolls through on purpose. Each `CategorySectionComponent` keeps its own page index as a signal and slices the category's products to 8 per page with a `mat-paginator` underneath the grid, and because the page index lives on the component instance rather than anywhere shared, the four categories paginate completely independently — paging through Electronics doesn't touch Apparel's position. It resets back to page one whenever the category re-enters `pending` (so a retry doesn't leave you stranded on page 4 of a list that's about to change). This is client-side slicing of an array that's already fully loaded in memory, which is fine here because the whole catalog is 40 mock products — it would not be fine against a real product catalog, where you'd want the API paginating with page or cursor params so the client never has to hold more than one page in memory at a time. I noted this more fully under trade-offs below.

One thing that wasn't in the brief but I added anyway: a search box above the four category sections. Once you've got pagination, a 40-item unsearchable list per category starts to feel like an oversight rather than a deliberate scope cut, so I filtered the gap. It's a plain debounced client-side filter, not a server search endpoint, for the same reason the directory search is client-side: the data's already sitting fully loaded in memory from the mock fetch, so there's nothing a server round-trip would buy you here except latency. Typing debounces at 140ms rather than the directory's 200ms — the directory is scanning 8,000 records and can afford a slightly longer debounce window without feeling laggy, but each category here is only ever filtering ~40 in-memory objects, so there's no cost argument for waiting as long; 140ms is about the shortest debounce that still reliably collapses a fast typist's keystrokes into one pass rather than several. `CategorySectionComponent` applies the filter locally (matching name or description, case-insensitive) and re-paginates against the filtered set, resetting to page one on every new term, so a category with 3 matches doesn't show you an empty page 4 leftover from before you typed anything. A category still loading shows its skeleton regardless of the search box, and a failed category keeps showing its error panel — the search only ever narrows data that's actually there.

Fixture data (40 products per category) is generated from adjective/noun word pools with index-based price, rating and review-count formulas — deterministic, no `Math.random`, so the same run always produces the same catalog.

## Task 2: directory autocomplete

The 8,000 records come from crossing an 80-name first-name list with a 100-name last-name list, so every combination is unique and the count is exact without anyone hand-typing a fixture file. Each record gets a lowercase `searchKey` (name, email, department all mashed together) built once at generation time — that's the detail I care most about here, because it means the actual filtering loop never touches `.toLowerCase()`. Do that per-keystroke over 8,000 rows and you're paying a string allocation cost that has nothing to do with the search itself.

The rest of the optimisation work is really about not doing more than you have to, in a few different places at once. Typing is debounced 200ms so a fast typist doesn't trigger eight filter passes for one query — and `distinctUntilChanged` on top of that skips re-filtering when the trimmed value hasn't actually changed, which matters more than it sounds like once you're also trimming whitespace. Below two characters I don't filter at all; a single-character query against 8,000 names matches a huge chunk of them and produces a list nobody's going to read, so it just short-circuits to a hint. The filter itself is a plain `for...of` loop rather than `.filter().slice()` — chaining those builds the entire match array first and then throws most of it away, which is wasted allocation once match counts run into the hundreds. My loop keeps scanning every record so the "100 matches" count stays accurate, but it stops pushing into the array it returns once it hits 50, so the expensive part (what eventually becomes DOM) is what's actually capped.

That cap is also why the virtual scroll viewport matters less than it looks like it should — at 50 items you could probably get away without it. I added it anyway because the DOM-node ceiling should hold even if the cap moves, and it's the kind of thing that's much easier to wire in from the start than to retrofit later. `trackBy` rides along with it so Angular reuses option elements across filter passes instead of tearing them down and rebuilding.

You can watch all of this working rather than take my word for it — there's a match count and a `performance.now()` duration shown live under the input. Type something broad like "an" and the duration visibly moves with the result size.

One honest limit: this is still a client-side answer to a problem that eventually needs a server-side one. 8,000 rows in memory is nothing; if this were a real directory with half a million employees, shipping the whole thing to the browser wouldn't work regardless of how tight the filtering loop is. The fix at that point is a paginated search endpoint doing the filtering server-side, with the client keeping the same debounce/cap behaviour against that endpoint instead of an array.

## Styling

There's a small token layer at `src/styles/_tokens.scss`: spacing, radius, shadow, font-size, icon-size and z-index scales, all as CSS custom properties on `:root`, plus a breakpoints map for the two responsive mixins in `_mixins.scss`. Every component stylesheet reads from these — `var(--space-md)`, `var(--radius-lg)`, and so on — instead of scattering `16px` and `0.75rem` around the codebase, which is the thing I actually wanted out of this: one place to change the spacing scale instead of five. Custom properties mean most components need zero import to use them — `var()` just works anywhere once `styles.scss` has loaded once, globally. The only thing that does need an explicit `@use` per file is the breakpoint mixin, because a media query condition has to be resolved at compile time and CSS custom properties can't do that; I added `stylePreprocessorOptions.includePaths` in `angular.json` pointing at `src/styles` so that `@use 'mixins'` works from any component depth without `../../../../` chains.

Color is the same story rather than a second palette living somewhere else: the Material theme itself is defined once, in `styles.scss`, as `mat.theme({ color: mat.$cyan-palette })`, and Angular Material generates the `--mat-sys-*` custom properties from that. The token file then aliases the handful I actually use — `--color-muted`, `--color-error`, and so on — onto those `--mat-sys-*` names, so there's exactly one upstream color decision (the palette) and everything else point back to it. The two colors that don't derive from the theme are the star-rating gold and the toolbar's white hover/active overlays, and both are deliberate: a rating color is a fixed convention that should look the same regardless of brand palette, and a white overlay on a colored toolbar is a Material state-layer convention, not a brand color. Both live in the token file, not hardcoded in a component, which was the actual point.

## Assumptions

- The four product delays and the one failing category (Home) are fixed constants rather than configurable, since the brief asked for a specific, demonstrable shape rather than a general-purpose mock framework.
- `DirectoryDataService` generates its 8,000 records the first time it's injected (i.e., on first navigation to `/directory`, since the feature is lazy-loaded), not literally before `bootstrapApplication` runs. I read "at bootstrap" as "once, up front, deterministically" rather than "before the router has resolved a route."
- Product images are solid CSS colour blocks rather than real or placeholder network images, per the brief's explicit allowance, so the gallery renders correctly with no network access.
- No backend, no persistence, no auth — everything is in-memory and resets on reload, which matches "mock API" in the brief.

## Trade-offs

- Virtual scrolling inside a `mat-autocomplete` panel means the panel's visible height has to be computed manually (rows-visible × row-height) rather than letting the panel size itself to content, which is a bit more code than a plain `mat-option` list would need.
- The 50-result cap is a deliberate trade of completeness for responsiveness. A query matching 200 records only shows the first 50 by scan order; there's no relevance ranking, so "first 50" is really "first 50 by record id."
- The filter loop doesn't actually break out early once it hits 50 matches — it keeps scanning the rest of the 8,000 records, it just stops pushing anything further into the array it returns. That was a deliberate choice: a true early exit (stop scanning entirely at 50) would be marginally faster, but I'd lose the true total match count, and the "showing 50 of N" footer would have to become "showing 50 of at least 50," which is a worse result for the reviewer even if the code looks slightly more aggressive about it. I'm trading a bit of scan time — still cheap over 8,000 records — for an accurate count over a strictly literal early exit.
- Categories, delays and the failing endpoint are simulated, so there's no real HTTP error taxonomy (timeouts vs. 4xx vs. 5xx vs. network-down) — every failure collapses to the same generic message. A real API layer would need to distinguish these and probably retry transient ones automatically.
- `ProductsFeedService` is provided per-route rather than app-wide, which means leaving and re-entering `/products` re-triggers all four requests from scratch. That's the right behaviour for demonstrating progressive loading on every visit, but it does mean there's no cross-navigation caching.
- The directory's 8,000 records live in memory for the lifetime of the app (singleton service) even after the user navigates away from `/directory`, trading a small constant memory cost for not having to regenerate the fixture on every visit.
- The product grid's pagination is client-side — all 40 products per category are already sitting in memory from the mock fetch, so paging is just an array slice keyed off a page index. That's a reasonable call for a fixed, tiny, fully-mocked catalog, but it's not how I'd build it against a real API. A real backend would paginate server-side with page or cursor query params, returning one page's worth of products per request, and the client would request the next page on demand instead of already holding the full list and just choosing which slice to show.

## What I'd do with more time

- Add a real HTTP layer behind an interface so the mock services could be swapped for `HttpClient` calls without touching the components.
- Server-side search for the directory, with the client-side filtering logic kept as a fallback/offline mode rather than the primary path.
- Sorting and category-level filtering on the products grid (price, rating).
- A dark theme toggle — the Material theme tokens already support it, it's just not wired up to a UI control.
- Broader component test coverage — the products page and directory search components themselves aren't directly tested yet, only the pieces they're built from (the feed service, the filter function, category-section, error-panel, loading-overlay). Worth noting this app is zoneless, so `fakeAsync`/`tick` aren't available for the debounce timing; I'd want to settle on a pattern for testing RxJS timing without zone.js before writing more of these, rather than reaching for real `setTimeout` delays in every spec.
