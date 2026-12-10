---
version: alpha
name: "Festival template by 8B"
description: "A one-page festival and fan-event site made of crimson, red, near-black and white slides under huge uppercase capitals with a pink heat sweep. Free HTML template by 8B, MIT."
colors:
  primary: "#6e0a1e"
  secondary: "#c8102e"
  tertiary: "#ff5c7a"
  neutral: "#fcfafb"
  surface: "#6e0a1e"
  on-surface: "#fcfafb"
  night: "#1c0509"
  ember: "#d9331f"
typography:
  headline-display:
    fontFamily: Asta Sans
    fontSize: 192px
    fontWeight: 600
    lineHeight: 0.84
    letterSpacing: -0.055em
  headline-lg:
    fontFamily: Asta Sans
    fontSize: 96px
    fontWeight: 500
    lineHeight: 0.9
    letterSpacing: -0.045em
  headline-md:
    fontFamily: Asta Sans
    fontSize: 64px
    fontWeight: 600
    lineHeight: 0.84
    letterSpacing: -0.055em
  price:
    fontFamily: Asta Sans
    fontSize: 44px
    fontWeight: 500
    lineHeight: 1
    letterSpacing: -0.03em
  body-lg:
    fontFamily: Asta Sans
    fontSize: 21px
    fontWeight: 400
    lineHeight: 1.35
    letterSpacing: -0.005em
  body-md:
    fontFamily: Asta Sans
    fontSize: 17px
    fontWeight: 400
    lineHeight: 1.5
  nav-link:
    fontFamily: Asta Sans
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.5
  label-md:
    fontFamily: Asta Sans
    fontSize: 13px
    fontWeight: 500
    lineHeight: 1.3
    letterSpacing: 0.01em
  button:
    fontFamily: Asta Sans
    fontSize: 15px
    fontWeight: 500
    lineHeight: 1
    letterSpacing: 0.005em
rounded:
  none: 0px
  lg: 22px
  full: 999px
spacing:
  slide-inset: 14px
  gutter: 64px
  gutter-phone: 20px
  section-y: 150px
  column-gap: 20px
  nav-height: 60px
  button-height: 48px
components:
  button-primary:
    backgroundColor: "{colors.neutral}"
    textColor: "{colors.primary}"
    typography: "{typography.button}"
    rounded: "{rounded.full}"
    padding: 0 24px
    height: "{spacing.button-height}"
  button-secondary:
    backgroundColor: transparent
    textColor: "{colors.neutral}"
    typography: "{typography.button}"
    rounded: "{rounded.full}"
    padding: 0 24px
    height: "{spacing.button-height}"
  nav-bar:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.neutral}"
    typography: "{typography.nav-link}"
    height: "{spacing.nav-height}"
  slide-light:
    backgroundColor: "{colors.neutral}"
    textColor: "{colors.night}"
    typography: "{typography.body-md}"
    rounded: "{rounded.none}"
  card-panel:
    backgroundColor: "rgba(28, 5, 9, 0.32)"
    textColor: "{colors.neutral}"
    rounded: "{rounded.none}"
    padding: 22px
  card-pass-day:
    backgroundColor: "{colors.secondary}"
    textColor: "{colors.neutral}"
    typography: "{typography.headline-md}"
    rounded: "{rounded.lg}"
    padding: 28px 26px 26px
  badge:
    textColor: "{colors.neutral}"
    rounded: "{rounded.full}"
    padding: 0 11px
    height: 26px
  schedule-ring:
    textColor: "{colors.neutral}"
    typography: "{typography.label-md}"
    rounded: "{rounded.full}"
---

# Ondo: festival template

## Overview

Ondo is a one-page site for a two-day music and culture festival, here a Seoul-themed event on a river quay. The idea is heat: surfaces run from deep crimson to red to near-black, several headlines are enormous capitals that warm from dim to white as they arrive, and circles recur as rings, portraits and windows. It reads like a night out, loud and fast, for fans who skim a lineup and buy a pass. All names, dates, prices and places in the demo are invented.

## Colors

The page is a stack of coloured slides on a crimson ground, white text throughout, pink only as a hot edge.

- **Primary (#6e0a1e):** a deep crimson that is the page ground, the top bar, the food and FAQ slides, the weekend pass, and the text colour on white buttons.
- **Secondary (#c8102e):** a strong red for the venue and contact slides, the day pass, the multiply tint that turns photos red and the start of the partners gradient.
- **Tertiary (#ff5c7a):** a hot pink for the bright end of gradient headlines, the sweep inside text links and the tint on one side of the battle photo.
- **Neutral (#fcfafb):** warm white for text on dark slides, white buttons, and the two light slides (looks and tickets).
- **Night (#1c0509):** the near-black slides (opening, lineup, battle, fan wall, footer), the pit pass, and text on light slides.
- **Ember (#d9331f):** an orange-red used only inside gradients, such as the start of the opening title and the end of the partners slide.

Hairlines are white at 22 to 65 percent on dark slides and night at 25 percent on light ones.

## Typography

A single family, **Asta Sans** (weights 300 to 600, Latin and Hangul), does everything, which is why the Korean words sit naturally beside English. Headlines are uppercase, weight 500 to 600, line height 0.84 to 0.9 and tracking pulled to -0.045em or -0.055em, so lines nearly touch. The opening title is sized from its character count (about 192px at 1440px wide, up to 17vw); lineup names are fitted to their column up to 160px; section titles run 40 to 96px; crew names and the partners title reach about 116px. On dark slides headlines carry a text gradient, not a flat colour; on the light slides they are flat night. Body is sentence case at 15 to 17px, leads 17 to 21px, labels 13px, prices 34 to 44px at weight 500. Mark Korean text with `lang="ko"`.

## Layout

Every section is a slide: a full-width block inset by a thin crimson margin (8 to 14px) on the sides and bottom, so the page reads as stacked panels. Inside, content sits on a 12-column grid with 20px gaps and fluid side padding of 20px to 64px, with no max width. The usual composition puts a headline across columns 1 to 7 and a short lead across 8 to 12. Vertical padding runs from 80px to about 150px. At 860px and below the grid collapses to one column, the link row is replaced by an icon button opening a full-screen crimson menu, the battle split turns horizontal, passes stack, and the venue plan sticks near the top while its text scrolls. The opening is always two screens tall; when the scroll motion runs, the battle stage sticks for 270 percent of the viewport and the looks section turns into a sideways track.

## Elevation & Depth

There are no drop shadows. Depth is made with layering: slides separated by the crimson margin, a sticky photo stage under scrolling text, translucent night panels with a 1px hairline and a small crosshair mark in the top right corner, and colour blends (multiply and colour modes) that stain greyscale photos red or pink. Gradients add glow: the opening title fills from ember through white to pink and red, and the partners slide fades from red to ember almost top to bottom.

## Shapes

Panels, slides, fields and the sticky stages are square. Round shapes carry the personality: lineup portraits, the round venue plan with four round photo windows, the nine schedule rings, audience avatars, fan wall crops, thin concentric rings behind contact, and pill buttons and badges at 999px. The three passes are the one rounded card (22px) and look like wristband stubs, each with a 2px dashed tear line above its price. Photos are cropped 3:4, 4:5, 16:9 or round, and often turned to greyscale and tinted red.

## Components

- **button-primary:** a white pill with crimson text, 48px tall. On hover a pale pink sheen slides across and a thin outer ring closes in from 9px to 4px away.
- **button-secondary:** the same pill as a 1px white outline on a clear fill, with the same ring on hover.
- **nav-bar:** a fixed 60px crimson bar with the wordmark, text links whose 1px underline runs a pink sweep on hover, and a Tickets button. It slides away on scroll down and returns on scroll up.
- **slide-light:** the white slide with night text (looks, tickets).
- **card-panel:** a translucent night panel with hairline and corner crosshair, used for audience bars and FAQ rows.
- **card-pass-day:** a ticket pass in red; the weekend pass is crimson and the pit pass night.
- **badge:** a 26px outlined pill, 12px text.
- **schedule-ring:** a circle with a time and a label, outlined at 65 percent white.

## Motion

The page loads no animation library. Scroll scenes are CSS scroll-driven animations (`animation-timeline: view()` and named view timelines), written per section in `<style data-8b-part="scene:...">` blocks. A small inline motion kit at the end of the body measures what CSS cannot (the title's size for its gradient, the looks track's travel) into CSS variables, numbers the items of `data-8b-items` groups, adds `is-in` to `data-8b-motion` elements as they arrive, pauses endless loops off screen, and smooths the mouse wheel (fine pointers only; touch scrolls natively). A gate script in the head sets `data-8b-live` on the root only when the browser supports `animation-timeline` and the visitor has no reduced-motion preference; every scroll rule is scoped to it. The motion idea is heat: text warms, photos switch from red to true colour, and circles open and close.

- **Heat headings:** the gradient fill of a title slides from dim to white as it crosses the lower half of the screen, tied to the scroll (`data-8b-motion="heat"`). Leads and lists rise 34px and fade in, staggered, once (`rise`); round photos and avatars close in from a larger, turned ring (`ringdraw`).
- **Opening:** on load (CSS keyframes) the photo settles from a 1.12 zoom, it drifts slowly, the title gradient flows back and forth, and the text lifts in. On scroll the photo zooms, Heat and Seoul slide apart, the small word flies up, and a crimson veil closes onto nine round windows that pop in from the centre. The photo layer is CSS sticky; the holes and the rings share their positions through `--i` (or `--col`/`--row` on phones).
- **Lineup:** each portrait grows from 0.42 to full size mid-screen as its name warms and slides sideways.
- **Battle:** the section grows to 270 percent of the viewport and its stage sticks to the top (CSS `position: sticky`); the split line sweeps to 74 percent, then 26, then back to 50 while each crew name scales up and the three rounds light in turn.
- **Zones:** the round plan holds still and zooms onto each zone as its text passes, dimming the others. The zoom targets are written in the zones keyframes, worked out from each spot's `--x` and `--y`: move a spot, update both.
- **Looks, food, partners:** a sticky sideways track with photos opening from a circle; the stall ring and avatars spin in, menu rules draw across; the portrait rises while four audience bars grow in turn.
- **Fan wall, tickets, contact:** each red-stained photo flashes true colour mid-screen; on wide screens the passes start bunched and fanned like a hand of cards, then spread, and on phones each slides in from a slight tilt; four rings widen behind the contact details.

With reduced motion, and in browsers without CSS scroll-driven animations (Firefox today), `data-8b-live` is not set: the smooth wheel and all scroll scenes are off and scrolling is the browser's own. Each section shows its finished layout: headings fully warm, the battle one screen split in half, the zone plan showing the whole hall, the looks as a vertical list, the fan wall red, the passes in a row, and the opening's second screen with its nine windows open. The opening's load-in and drift are CSS keyframes under `prefers-reduced-motion: no-preference`, so they still play in Firefox and stop with reduced motion. Hover effects and the navigation bar's hide on scroll remain in both cases. If a scene's script throws, the kit logs an error and switches off that scene's styles, so only its section stays static. Keep the `data-8b-motion` values, `data-8b-items`, `data-8b-section` and the classes the scenes target.

## Do's and Don'ts

- Do keep headlines uppercase, tight and filled with the heat gradient.
- Do build sections as inset slides on the crimson ground and alternate night, crimson, red and white.
- Do stain photos red or grey them out; the fan wall shows true colour only as a photo crosses the screen.
- Do use circles for portraits, plans and rings, and pills for buttons.
- Do keep panels square with hairlines, not shadows.
- Don't add drop shadows, glassy blur, or a second typeface.
- Don't introduce blue, green or purple; pink stays at the hot edge.
- Don't round panels or slides; only the passes carry a radius.
- Do build new motion as CSS scroll-driven animations scoped to `[data-8b-live]`, with the inline kit for measurements; keep the gate script, `data-8b-section` and `data-8b-motion`.
- Don't add GSAP, Lenis or any other animation library.
