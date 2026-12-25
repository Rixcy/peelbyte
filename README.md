<p align="center">
  <a href="https://peelbyte.rickbooth.me/"><img src="docs/peelbyte.webp" width="100%" alt="Peelbyte · Stickers for the terminally online."></a>
</p>

<p align="center">
  <strong><a href="https://peelbyte.rickbooth.me/">Live demo ↗</a></strong> ·
  <a href="artwork/">Artwork</a> ·
  <a href="#run-locally">Run locally</a> ·
  <a href="LICENSE.txt">MIT licence</a>
</p>

**Peelbyte** is a pretend sticker shop for anyone who’s argued with a chatbot about the number of R’s in “strawberry”. Try a pack on a laptop, turn an inside joke into a label or see how much you’d save on 25 debugging ducks.

**Nothing is for sale.** Checkout lets you copy a list. Your basket, favourites and custom text stay in your browser.

## Pick a pack

Each cover opens a full-size A5 sheet. There are 30 original designs across six packs.

<p align="center">
  <a href="artwork/sheets/yes-bot.png"><img src="docs/yes-bot.webp" width="260" alt="People Pleaser: You’re absolutely right!"></a>
  <a href="artwork/sheets/vibe-coding.png"><img src="docs/vibe-coding.webp" width="260" alt="Vibe Coding Club: headphones on, tests off"></a>
  <a href="artwork/sheets/hallucination-station.png"><img src="docs/hallucination-station.webp" width="260" alt="Hallucination Station: I made it up"></a>
  <a href="artwork/sheets/log-off.png"><img src="docs/log-off.webp" width="260" alt="Log Off Club: touch grass"></a>
  <a href="artwork/sheets/bug-bounty.png"><img src="docs/bug-bounty.webp" width="260" alt="Bug Bounty: works on my machine"></a>
  <a href="artwork/sheets/token-burners.png"><img src="docs/token-burners.webp" width="260" alt="Token Burners: context lost"></a>
</p>

Prefer five of the same sticker? The [repeat sheets](artwork/sheets/repeats/) use the same A5 layout (1749 × 2481 px at 300 ppi). The shop serves [small WebP previews](public/stickers/). The transparent PNGs and print proofs stay in this repo.

## Run locally

You need Node.js 26 and npm. No API keys, database or Cloudflare account required. Clone or download this repo, then run these commands in the project folder:

```sh
npm ci
npm run dev
```

`npm test` checks the [catalogue](src/catalogue.ts), [basket discounts](src/basket.ts) and saved baskets. `npm run build` type-checks the React app and builds the static site with Vite.

## Host your own copy

Serve the contents of `.cloudflare/output/v1/workers/default/assets/` at the root of any static site. Keep the licence files with the build.

For Cloudflare Workers, run `npx cf auth login` and `npx cf deploy`. This uses your account’s `workers.dev` address by default. To use a custom domain, set `PEELBYTE_DOMAIN` to a hostname in your account before running `npx cf deploy`.

## Licence

Print the ducks, remix the shop or sell your own version. The [MIT licence](LICENSE.txt) covers Peelbyte’s code, documentation, artwork and print sheets. Include the copyright and permission notice with copies or substantial portions.

The sticker illustrations, cursor and laptop mockup are AI-generated. The licence covers only the rights the author can grant and doesn’t clear third-party trademarks.

React, React DOM and Scheduler (MIT), Lucide (ISC, including MIT-licensed Feather icons), Bricolage Grotesque and DM Sans (SIL Open Font License 1.1) retain their own licences. The build includes the full notices in `THIRD-PARTY-LICENSES.txt`.
