# Cast Probe — Wave 1

> Goal: 4 prompt-only `gpt_image_2` shots of the maker archetype. Pick the
> strongest face. Pass that `job_id` as `medias.value` for every subsequent
> maker shot in Wave 2. Per `feedback_i2i_character_pipeline.md`.

## Archetype lock

- American man, late 50s to mid 60s
- Apprenticed in Wajima (urushi) and Hiroshima (Sailor) in his late 20s;
  has carried that training for ~30+ years. Reads as someone who has done
  the work, not someone in costume.
- Weathered hands; deep concentration
- Salt-and-pepper hair, neat but not styled
- Optional thin wire-frame reading glasses (vary across the four shots)
- Wears American-craft work clothes: chambray work shirt, heavy canvas or
  duck-cloth apron, dark work jeans. Nothing branded.
- Calm, never posed; caught mid-action

## Shared environment

- Converted barn / outbuilding workshop on family land, Hudson Valley NY
- Oak workbench, wide-plank wood floor, exposed-rafter ceiling
- Steel-frame industrial-style windows (NOT shoji, NOT Japanese-style sash)
- Late-afternoon window light from upper-left, low Kelvin (2800–3000K)
- Single warm tungsten task lamp on the bench
- Background details that signal trans-Pacific apprenticeship: a small
  Japanese plane on a shelf, a single woodblock print on the wall, a small
  ceramic dish — quietly placed, never foregrounded
- Foreground details that signal Hudson Valley: oak workbench, vintage
  Stanley files, an old Yankee drill press in soft focus
- 50mm or 35mm lens equivalent, candid mid-distance to close-up
- Filmic stock; deep shadows in corners; not over-exposed

## Per-shot prompt drafts

### Probe 01 — Three-quarter at the oak bench

> An American fountain-pen maker in his early 60s, salt-and-pepper hair,
> thin wire-frame reading glasses, wearing a chambray work shirt and a
> heavy waxed-canvas apron. Seated at a wide oak workbench in a converted
> barn workshop in the Hudson Valley, NY. Three-quarter angle facing
> camera-right, looking down at his hands as he inspects a turned ebonite
> pen blank. Late-afternoon window light from upper-left through a steel-
> frame industrial-style window, low Kelvin (2900K), warm and soft.
> Single tungsten task lamp on the bench casting a warm pool. Deep shadows
> in the corners. Background: vintage Stanley files, brass calipers, a
> small lathe, and on a high shelf a single Japanese hand plane and one
> small ceramic dish. Wide-plank wood floor. Exposed-rafter ceiling out
> of focus above. 50mm equivalent, mid-aperture (f/4), filmic stock,
> candid not posed. Natural grain. Quiet, contemplative atmosphere.

### Probe 02 — Hands at the lathe (closer in, partial face)

> An American fountain-pen maker in his early 60s, weathered hands holding
> a small lathe spinning a piece of ebonite. He is leaning forward, focused,
> partial face visible in the upper third of frame — only one eye and the
> bridge of his thin reading glasses. Background: oak workbench, files,
> polishing compound, a Japanese chisel resting on a leather strop.
> Window light upper-left at 2900K through a steel-frame industrial window.
> Specular highlight along the spinning ebonite cylinder. Shallow depth of
> field, focus on the hands and the cylinder. 50mm equivalent, f/2.8.
> Filmic, candid, Hudson Valley converted-barn workshop interior.

### Probe 03 — Standing at counter, mixing urushi

> An American fountain-pen maker in his early 60s, salt-and-pepper hair,
> chambray work shirt, heavy waxed-canvas apron, dark work jeans, standing
> at a small wooden counter mixing urushi (Japanese lacquer, deep
> vermillion-black) in a small ceramic dish with a thin wooden stirring
> stick. Three-quarter from camera-right, looking down at the dish. The
> dish and the stirring stick are Japanese-style; the wooden counter is
> American oak. Background: a shelf of small glass jars, a hanging cotton
> towel, on the wall a single small woodblock print in soft focus. Window
> light from upper-left at 2900K. Mid-aperture f/4. Quiet, focused,
> mid-action.

### Probe 04 — Profile portrait, looking at work

> An American fountain-pen maker in his early 60s, in profile from
> camera-right, looking down at a piece of work just out of frame. Salt-
> and-pepper hair, no glasses in this shot, weathered face, calm
> expression. Wearing a chambray work shirt under a heavy waxed-canvas
> apron. Window light from camera-left through a steel-frame industrial
> window, rim-lighting his profile and the side of his apron. Hudson
> Valley converted-barn workshop interior in soft-focus background. 85mm
> equivalent, f/2.8, shallow depth of field. Filmic, low-key, contemplative.
> Late afternoon, 2900K.

## Selection criteria (Bryan picks after generation)

- **Identity strength** — face must read as one specific person across all
  four, even with `gpt_image_2`'s known identity drift
- **Light quality** — warm 2900K window light landing the way we'll need
  it for Wave 2 hero shots
- **Hands** — weathered but specific, not generic-old
- **Authenticity of place** — does the converted-barn workshop read as
  Hudson Valley American craft, NOT as "Japanese workshop with Western
  furniture"? The trans-Pacific signal must come from background details
  (Japanese plane on shelf, woodblock print) not from the room itself.

## Higgsfield notes

- Use `gpt_image_2`. Skip Soul training (we are not committing to soul_2
  register; will conflict with `gpt_image_2` for hero shots).
- Load `mcp__higgsfield__generate_image` schema via ToolSearch before first
  call (nested-param tools fail silently otherwise).
- Expect 60–90s per generation. 8-job concurrency cap on ultra plan — fire
  all four in parallel.
- "Looking at camera" triggers NSFW false-flag in some portrait + reference
  combos; we phrase as candid action throughout.
