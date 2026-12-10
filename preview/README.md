# Immersive globe preview

This isolated preview branch does not publish to GitHub Pages. `preview/baseline/` preserves the exact source snapshot, full inline JavaScript, and an interaction inventory from before the redesign. The preview keeps news content/data separate from the renderer, theme engine, and rabbit character.

The 3D globe uses the bundled Globe.gl 2.46.2 MIT build so the map works without a third-party runtime CDN. A 2K equirectangular Earth texture is bundled locally; its upstream source is listed in `assets/THIRD-PARTY.txt`. The day/night texture is recalculated from UTC clock time and solar declination every five minutes. News coordinates remain empty unless an input source provides explicit coordinates.

The mobile layout starts the rabbit food basket and quiet house collapsed to leave the story and market clock visible; each remains one tap away and retains its original controls and artwork.
