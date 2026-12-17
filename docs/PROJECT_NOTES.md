# Manara Next — foundation notes

## What this package is
A first functional editorial foundation, not a finished commercial product. It establishes the visual language, responsive page architecture and core interactions.

## Included
- Cinematic image-led hero with slow motion, atmospheric overlays and grain.
- Editorial sections and curated discovery cards.
- Category filtering and accessible collection dialog.
- Local saved library and private on-device journal using localStorage.
- English, French and Arabic interface strings; Arabic switches document direction to RTL.
- Optional generated ambient tone using Web Audio (no external music file).
- Responsive layouts, keyboard activation for collection cards, reduced-motion support.
- Basic service worker and installable PWA manifest.

## Important limitations to address before public launch
1. Photography is currently loaded from Unsplash image URLs and needs internet access. Replace with licensed, optimized local assets before production.
2. The collection writing is original Manara seed content, not attributed quotations or scholarly references.
3. Saved items and journal entries are local to the current browser/device. There is no account, cloud sync or encryption.
4. The quote in the editorial section is attributed to Mary Oliver's *Upstream*; verify edition and exact wording before publishing.
5. The service worker caches the app shell; remote photography and web fonts may not be available offline.
6. No automated browser test suite or Android wrapper is included in this foundation.

## Next engineering phase
- Add Playwright tests for navigation, filters, dialog, language/RTL, saves and journal.
- Audit all remote assets and download optimized licensed images.
- Add content schema, source records and editorial workflow.
- Add accessibility audit, performance budget and offline asset strategy.
- Decide whether to wrap with Capacitor for Android after web foundation is approved.
