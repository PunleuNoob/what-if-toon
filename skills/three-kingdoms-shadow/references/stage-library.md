# Stage library — "Lantern" style

## The stage (every shot)

- A **paper screen lit from behind**: a radial lamp glow (brightest upper center, falling off to
  darker corners), faint paper grain, soft vignette.
- **Layered painted backdrops** at decreasing opacity: far mountain ridges (3 layers, softer and
  lighter with distance), mid props (trees, buildings), stage strip.
- **Stage strip**: a thin carved wooden band along the bottom third with a repeating fret / cloud
  pattern; puppets stand on it. Below it: the dark understage `#28140B` (where rods disappear in
  Theater mode).
- Puppets cast a faint soft **second shadow** slightly offset (the screen's depth).

## Palette (sampled from the approved test episode, then extended)

| Role | Hex |
|---|---|
| Lamp hot spot (amber) | `#F2E19F` |
| Screen glow | `#C0A979` |
| Screen edge / vignette | `#7A5930` |
| Far hills | `#8A6F44` (60% opacity) |
| Stage strip | `#7D582E` |
| Understage | `#28140B` |
| Outline / dark puppets | `#1E1208` |
| Caption frame | `#2B1A0E` + gold `#C9A24A` border |
| Seal red (key accent) | `#B3261E` |
| Peach blossom | `#E8B4B0` |

### Light moods

| Mood | Hot spot → edge | Accent |
|---|---|---|
| Amber (default) | `#F2E19F` → `#7A5930` | gold `#C9A24A` |
| Court | `#EFE6C8` → `#5E5440` | cold lattice shadows `#3A3428` |
| Night | `#5E6E9A` → `#141A2E` | lantern `#FFB55A` |
| Fire | `#FF9A3D` → `#4A140A` | embers `#FFD27A`, smoke `#2A1A14` |
| Omen | `#A7B08A` → `#2F3226` | pulse `#D8E0A0` |
| Oath / triumph | `#FFF6DC` → `#B08A4E` | petals `#E8B4B0`, bloom white |

## Sets (build once, reuse)

| Set | Backdrop pieces | Notes |
|---|---|---|
| **Peach garden** | Garden gate (two fret-carved posts, tiled roof, red lintel, 桃园 plaque, picket fence), carved peach trees in full bloom (forked trunk with bark grain; round, lumpy canopy of overlapping cut-out clusters in two pinks with dark limbs showing through; dense five-petal blossoms in three pinks with a deep-rose heart and gold stamens; fallen petals at the roots), altar table with incense burner, ox and white horse | Oath / triumph light; falling petals |
| **Village street** | 2–3 houses with lattice windows, notice board (recruitment poster), well | Amber |
| **Inn / wine shop** | Counter, wine jars in a row, hanging lantern, cart outside | Amber, warm lantern |
| **Imperial court** | Stepped throne under lattice canopy, two pillars with studs, officials in rows | Court light |
| **Eunuchs' chamber** | Screens with lattice, incense smoke | Court → Night |
| **Yellow Turban camp** | Tents, yellow banners with talismans, campfires | Fire or Night |
| **Battlefield** | Bare ridge, broken spears, banners of both sides | Fire; crowds of puppets |
| **City gate / walls** | Crenellated wall, gate tower, banners | Amber or Fire |
| **Road / journey** | Layered hills, willows and pines at parallax 0.85, foreground grass | Amber, tracking camera with parallax |
| **Map card** | Parchment, ink coastline, Yellow and Yangtze rivers, province names | Overlay style, not lit stage |

## Trees (carved set pieces, `lantern/trees.mjs`)

Trees are flat carved pieces like the puppets: one ink silhouette, cut-out holes that let the lamp
through, no rods. Each call takes a seed, so a row of trees never repeats exactly. Pick the
species and stage for the story beat; don't decorate at random.

| Tree | Variants | Use |
|---|---|---|
| **Peach 桃** `blossomTree` | form `round` (the oath trees) · `tall` (narrow, upright) · `wide` (old, gnarled, spreading) · `young` (sapling) | The peach garden, homes, spring |
| | bloom `bud` (buds, a few first flowers) · `full` (dense canopy) · `fall` (thinning canopy, petals in the air and on the ground) · `bare` (twigs only) | bud = hope, beginnings; full = the oath, triumph; fall = partings, deaths, the end of an era; bare = winter, omens, a dead dynasty |
| **Willow 柳** `willowTree` | sways with `t` and `wind` | Rivers, roads, journeys, farewells (the willow is the parting tree) |
| **Pine 松** `pineTree` | tiered needle pads | Mountains, hermits and strategists, endurance, loyalty under pressure |
| **Bamboo 竹** `bamboo` | `stalks` count, sways with `t` | Camps, scholars' studies, groves, ambush cover |

Scale trees to the shot like any set piece: their trunks stand on the stage strip, and in a
medium shot their canopies may run off the top of the frame.

## Battle staging

- Armies = rows of small identical puppets; front rank sharp, rear ranks softer and smaller.
- Charges: whole rows slide across, bobbing; dust as soft shadow puffs.
- Duels: two puppets in medium shot, weapons clash at the center line with a light flash.
- Casualties fall backward stiffly and drop below the stage strip (never gore).
- Fire light mood + drums; cut to the map card to show the result.

## Graphics

- **Act card**: wood plaque lower left, "Act I" italic small, title large serif.
- **Name card**: red seal `#B3261E` with the Chinese name in white, English name + role beside it.
- **Number card**: parchment banner with gold border, one number + 2–4 words.
- **Rule/omen banner**: hanging scroll unrolls from top with the line written in serif.


## Depth layers and parallax (`lantern/world.mjs`)

| Layer | Parallax p | Look |
|---|---|---|
| Sky | 0 | Lamp gradient that breathes with the flicker; low-frequency parchment mottling |
| Far hills | 0.12 | Hill color mixed 45% toward the lamp's hot color, 50% opacity, soft 2 px blur |
| Mid hills | 0.30 | Mixed 20% toward the mid tone, 72% opacity, faint ink edge |
| Near bank | 0.62 | Darkened hill color, sharp ink edge, carved grass tufts |
| Roadside trees | 0.85 | Smaller trees slightly back from the puppets |
| Stage floor + puppets | 1 | The fret strip, everything that touches the ground |
| Foreground | 1.3 | Darkest: stones and grass that bend with the gusts, low on the frame |

A layer with parallax p sees zoom 1 + (z − 1)p and focus C + (f − C)p. Parallax is a camera
effect only: it never changes the world speed of horses, carts or wheels.

## Atmosphere

- **Wind** `wind(t)`: breeze 0.22 + slow swell + irregular gusts (seeded, about every 4–7 s).
  Petal drift uses its integral, so a gust carries every petal sideways together.
- **Petals** `petals(t, {depth})`: far (small, pale), mid, near (large); each petal has its own speed, drift, flutter and size.
- **Lamp flicker**: ±5%, three slow sine terms. Never strobe.
- **Shadows**: `castShadow()` offsets a set piece's soft shadow away from the lamp; animals and wheels get floor contact shadows.

## Carts and their jobs
See `puppet-bible.md` → *Animals and carts*. Each cart appears only in scenes that fit its job.

## Ground and vehicle staging (V2 addition)
- Treat the upper surface of the stage strip as the ground baseline. Assign a shared groundY for hooves, wheels and feet in each shot; depth offsets must be intentional.
- Keep vehicle wheel centers at groundY minus their radius. Attach the carriage body to axle centers, and the shafts/harness to named vehicle and animal anchor points.
- For a journey, use a camera truck or backdrop slide without silently changing the world-space speed of the horse, carriage or wheels. Parallax is an artistic layer, not a force moving the carriage.
- The road/journey set should include sufficient horizontal space to show the full horse, shafts, wheels and carriage in at least one establishing shot. If a close shot crops the horse, first establish the connection in a wide or medium shot.
- For uneven ground, keep hoof/wheel contacts on the terrain profile and use restrained body pitch/bob; never let the carriage float over a ridge.
- Reserve a subtitle-safe band near the bottom that does not obscure the primary contact points or the vehicle hitch; adapt for vertical crops.
