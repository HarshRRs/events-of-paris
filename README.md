# Desi Events website

Light themed, responsive website for Desi Events. The root `index.html` runs without a build step. The site also includes an events index (`events/index.html`), next event page (`events/next/index.html`), and current privacy information (`privacy/index.html`). The 20 December 2026 party starts at 7:00 PM at Shalimar Restaurant and offers Single and Double Stripe checkout links. Gallery images, policies, contact details, and email signup remain previews until the organiser provides real information.

## Run

Open `index.html` directly, or serve the project folder with any static HTTP server. A small `server.mjs` is included and runs with Node.js:

```sh
node server.mjs
```

The homepage uses `src/site.js` for its interactions. GSAP handles the hero entrance; Motion handles interaction feedback and selected scroll reveals; PhotoSwipe handles the gallery; Embla handles event preview swiping; dotLottie renders the namaste halo; and Three.js renders a subtle hero background. These optional enhancements load from pinned CDN imports with static fallbacks. The inner pages use `src/inner-pages.js` for their mobile menus. All nonessential movement is disabled by `prefers-reduced-motion`.

## Content to replace before launch

- Confirmed ticket prices. The event date, start time, venue, address, and Single and Double booking URLs are present.
- Real Desi Events photos in `public/images/`.
- Confirmed age, dress, group, and refund policies.
- Mailing list backend, consent wording, organiser identity, privacy contact, service provider details, and final privacy policy wording.
- Official social, contact, and legal links.

## Ticket delivery setup

The site includes a ticket page at `/ticket/` and a Vercel Function at `/api/ticket`. The function retrieves the Checkout Session from Stripe, requires a completed live payment, and matches its Payment Link to one of the two ticket links before showing a downloadable card. No Stripe key is stored in the repository.

To activate post-payment delivery:

1. Add `STRIPE_SECRET_KEY` to the **Production** environment of the `events-of-paris` Vercel project. Use the live secret key for the Stripe account that owns both Payment Links. Redeploy after adding it.
2. In Stripe, edit **both** Payment Links. Under **After the payment**, choose **Redirect to your website** and enter `https://desiparis.com/ticket/?session_id={CHECKOUT_SESSION_ID}`.
3. Run a real low-value purchase on each link and confirm that the ticket type, holder and download match the order. Test payments cannot issue tickets on the live site.

The ticket page deliberately refuses to issue a card if payment is incomplete, if verification is not configured, or if the payment came from another Stripe link. The card includes the organiser's event date and start time plus artwork generated from the supplied Christmas poster reference. The same artwork appears beside the homepage ticket options and on the event pages. It is proof of payment, not a check-in or anti-reuse system.

## Design and licences

Palette: paper `#f8f8f6`, ink `#171717`, magenta `#da3d7b`, saffron `#ffdd53`, orange `#ec5c28`, deep plum `#241b30`. Space Grotesk carries headlines; DM Sans carries body copy. The layout pairs a clean white editorial surface with a vibrant poster composition and a single dark experience section.

The identity includes a scalable [brand mark](public/images/desi-events-mark.svg) used in the header, footer, and favicon, plus a [standalone wordmark](public/images/desi-events-logo.svg). The symbol depicts a young woman greeting visitors with her palms together in a namaste gesture. The generated illustration was used as a concept reference; the site uses a simplified SVG mark for clarity at small sizes.

The three photographs in `public/images/` were generated specifically for this project and are labelled as illustrative reference imagery throughout the site. They do not depict Desi Events events.

Design guidance consulted: UI UX Pro Max (MIT) and Anthropic Frontend Design (Apache 2.0). Animation dependencies: Motion (MIT) and GSAP (standard no-charge license, including commercial use). No code or assets were copied from the other referenced component libraries.


