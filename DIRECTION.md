# Hudson Pen Works — Creative Direction (Wave 0)

> Status: Wave 0 draft. Awaiting Bryan-review checkpoint before Wave 1 (cast probe).

## What this is

A fictional fountain-pen launch page for **Hudson Pen Works**, an American
single-maker pen house in the Hudson Valley, NY. The founder apprenticed in
Wajima (urushi capital) and Hiroshima (Sailor country), then returned to
family land in the Hudson Valley to make pens by hand. This piece launches
a new flagship model with a companion ink line.

The page is shot through a maker-documentary lens — reverence for the hands,
the materials, and the trans-Pacific story woven through the workshop. The
Japanese tradition is in the techniques (urushi cure, ebonite turning,
hand-finished nibs); the American context is in the room (converted barn,
oak workbench, steel-frame windows, Hudson Valley light).

The new technique pushed by this project is a **real-time WebGL fluid
simulation**: ink that behaves like ink (advection, diffusion, color
mixing), driven by cursor and scroll. Hero opening (cursor pulls ink that
resolves into the wordmark), Inks section (three companion inks demonstrated
through three fluid behaviors), and ink-bloom interstitials between sections.

## Brand

- **Name:** Hudson Pen Works
- **Mark:** wordmark + small 林 (forest) kanji as a secondary mark — the
  founder's apprenticeship-studio name carried as a quiet callback. Lockup
  decisions land in Wave 4.
- **Origin (fictional):** founded by an American maker, mid-50s to mid-60s,
  who apprenticed in Wajima for urushi technique and Hiroshima for nib
  finishing. Returned to the Hudson Valley to set up a one-person workshop in
  a converted barn on family land. Makes one pen at a time. No production
  line, no apprentices yet.
- **Voice anchor:** the maker's notebook — first and third person mixed.
  Specific over poetic. Real numbers — 90-day urushi cure, 14k vs 18k,
  F/M/B/stub grinds. References to the apprenticeship surface naturally,
  not as marketing. No marketing register.

## Pen-model name candidates (Bryan picks one)

1. **The Beacon** — Beacon is a Hudson Valley town, also a symbol (a fixed
   light, a guide). Single evocative word, place-anchored, sets up a
   model line of place-named pens. **Recommended.**
2. **No. 01** — clean numeric. Catalog-feel like Best Made's tool numbers
   or Postalco's notebook codes. Sets up No. 02, No. 03 ink colors. The
   most quietly confident option; least poetic.
3. **The Wajima** — direct homage to the apprenticeship town. The
   trans-Pacific story is in the model name itself. Risk: slightly more
   on-the-nose; reads as "this pen is the Japanese one" rather than "this
   is our Hudson Valley pen built on Japanese tradition."

## Tone register

- Dark cinematic — ink/ink-soft/smoke tonal variation as the canvas
- Warm low-Kelvin Hudson Valley window light as the photographic counterweight
- Slow pacing. Patience as a feature. One thought per section.
- The piece feels like a maker's notebook on a dark desk lit by one warm
  lamp at the end of the day, not a launch keynote.

## Palette

```
ink            #0A0A0C    base black, cool undertone
ink-soft       #15151A    elevated surface, section interior
smoke          #2A2A30    section division, subtle elevation
paper-warm     #E8E0D0    warm off-white — primary type color
paper-soft     #C8BFA8    secondary type / dim labels

urushi-shu     #7A1F1A    deep vermillion accent (real urushi color)
brass          #A88B5C    nib accent, micro-detail only

ink-sumi       #08080C    sumi color (near-pure black, slight blue cast)
ink-indigo     #0E1A3A    indigo color (deep blue-violet)
ink-iron       #1A1810    iron-gall (warm grey-black, rust shift over time)
```

Restrictions:
- urushi-shu is *accent only* — never a fill. Punctuation, never paragraph.
- brass is even more restricted — single pixel-thin underline / mark only.
- The three ink colors live only in the Inks section's fluid sim.

## Lighting language (for Higgsfield prompts)

- **Workshop interior (Hudson Valley barn):** late-afternoon window light
  through steel-frame industrial-style windows, low Kelvin (2800–3000K).
  Wide-plank wood floor catches the light. Deep shadows in corners. Single
  warm tungsten task lamp at the bench. Filmic, contemplative.
- **Product close-ups:** single key light, no fill. Shadow side reads.
  Specular highlights only on metal (nib) and lacquered surfaces.
- **Maker portraits:** candid, three-quarter, looking down at work. Never
  "looking at camera" (Higgsfield NSFW false-flag — phrase as candid action).
- **Origin / apprenticeship references:** if we include any Japan-shot
  flashback stills, treat them as cooler-lit, slightly more silver-toned —
  visual signal that "those were then; this is now."

## Materials (kept real)

The brand and place are partly real (Hudson Valley exists). The maker is
fictional. The materials and techniques in copy are real. This is the
protective constraint that keeps the doc angle from reading thin.

- **Urushi** (Japanese lacquer): tame-nuri (polished glassy finish),
  kashū (wood-base lacquer). Cures in humidity over months — 90 days for
  five layered coats is a real number we can claim.
- **Ebonite**: vulcanized hard rubber, the traditional pen body material;
  warm in the hand, ages with patina.
- **Nib alloys**: 14k (more flex, softer line) vs 18k (harder, sharper).
- **Nib grinds**: F (fine), M (medium), B (broad), stub (calligraphic flat).
- **Inks**: sumi (soot-based, near-black, watery), indigo (dye-based, thick),
  iron-gall (oxidizes after writing — real historical chemistry).
- **Tools (Japanese imports, American workspace):** small Japanese chisels,
  hand-forged plane from Wajima, brass calipers, a small lathe; alongside
  American tools (oak workbench, vintage Stanley files, an old Yankee drill
  press). The trans-Pacific evidence is in the tools.

## Typography (locked direction; specific faces decided Wave 4)

- **Display:** a serif with quiet authority. Direction: Source Serif 4
  Display, or Cormorant Garamond at heavy weight. Not Italiana (overused).
- **Body:** a quiet serif. Source Serif 4 Text or Crimson Pro.
- **UI / labels:** a calm sans. DM Sans or IBM Plex Sans. Not Inter.
- **Monospace** (for nib grind labels, spec numbers): JetBrains Mono Light.
- **Treatment:** kerning open, line-height generous (1.6+), small caps for
  section labels.

## Copy voice anchors

- One thought per section. Paragraphs of two short sentences max.
- Real numbers when they exist — "90 days," "14k," "0.6mm tine."
- First person used sparingly: "I learned to mix urushi in Wajima. I make
  one pen at a time, here."
- Third person carries body copy: "The body is turned from ebonite, then
  finished in five urushi coats over 90 days."
- No marketing verbs — *delivers, empowers, redefines* — banned.
- Section labels use small caps — "Origin," "Workshop," "Materials," etc.
- Apprenticeship references should feel earned, never tourist-y.
  Specific: "Wajima," "Sasagawa-sensei's bench," "the kura where urushi
  cures." Generic: "Japan," "the East," "Eastern philosophy." Banned.

## References

- Postalco's brand voice and origin story (American-Japanese pattern)
- Sailor "Realo" production line documentaries
- Nakaya commission process
- Best Made Co (RIP) — American-craft register before they slipped into
  catalog mode
- Heath Ceramics — American craft brand with quiet visual confidence
- Architectural Digest workshop photography (interior + craft, low-key)
- Ozu's static interior shots — patience, depth, single light source

## What this is NOT

- Apple-launch slick (no centered hero copy + glowing product)
- Pinterest-template minimal (no marble + sans-serif + lots of whitespace)
- Italian-luxury editorial (no warm-orange + serif-italic + cinema-letterbox)
- Squarespace clean (no full-bleed video header with parallax mask)
- Brooklyn-design-shop tropes (no exposed brick + Edison bulbs + reclaimed
  wood + hand-lettered chalkboard menu)
- "Japanese-flavored" American craft — appropriation tropes. The story is
  about apprenticeship and earned technique, not aesthetic borrowing.

## New-technique role (fluid sim)

- **Hero:** cursor pulls ink across the page; ink settles into the wordmark.
  Sim runs at 256×256 (desktop) / 128×128 (mobile). Color: ink-sumi.
- **Inks section:** three ink behaviors — sumi (watery, fast diffuse),
  indigo (thick, slow), iron-gall (spreading + slight color shift over
  time). Cursor-driven on desktop; tap-and-drag inside `touch-action: none`
  zone on mobile.
- **Interstitials:** between Heritage→Workshop, Workshop→Materials,
  Materials→Inks. IntersectionObserver-triggered single bloom on entry.
  Subtle. Punctuation only.
- **Fallback:** static pre-rendered ink-bloom poster PNGs when reduced-motion
  or WebGL2 absent.

## Asset budget (Wave 1 + Wave 2)

- 4 cast-probe shots (gpt_image_2, prompt-only) — pick the strongest face,
  pass `job_id` as `medias.value` for all subsequent maker shots
- 8 hero shots — see `prompts/hero-shots.md`
- 3 atmosphere stills — drying urushi panels, wordmark on a piece of barn
  wood, pen on desk

## Open creative questions (resolved in Wave 4 design phase)

These are mockup-level decisions, not direction-level:

- Hero composition: pen centered vs off-center vs "approaching" the page
- Wordmark resolve animation: ink-pull-into-letters vs splash-resolve vs
  letterform-emerges-from-blot
- Inks section layout: three columns vs three full-bleed scenes vs one
  canvas with section-driven color swap
- Workshop section pacing: scroll-pinned vs sequential reveal-on-scroll
- Should we include 1–2 "apprenticeship in Japan" flashback stills as
  origin imagery, or keep the page entirely Hudson Valley present-day?
  (Recommendation: 1 flashback still in Heritage section, treated cooler-
  toned. Decide Wave 4.)

These get resolved with the visual-companion browser when we hit Wave 4.

---

## Wave 0 deliverables checklist

- [x] `DIRECTION.md` (this file)
- [x] `prompts/cast-probe.md` — Wave 1 prompt drafts
- [x] `prompts/hero-shots.md` — Wave 2 prompt drafts
- [ ] **Bryan-review checkpoint** before Wave 1 generation

## Pending Bryan decisions before Wave 1

1. Confirm brand name **Hudson Pen Works** ✅ (locked this round)
2. Pick pen-model name from candidates (Beacon recommended)
3. Approve cast-probe prompts
4. Approve subdomain plan: `hudsonpen.2nx.co` or `hudson.2nx.co`
   (recommend `hudsonpen.2nx.co` — `hudson` alone collides with too many
   real-world things)
