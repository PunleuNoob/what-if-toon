# Puppet bible — "Lantern" style

Source of truth for every puppet. Copy each **Locked description** verbatim into image/video
prompts, and reuse the same reference sheet for every shot.

## Construction (all puppets)

- Flat translucent dyed-leather look: colored panels with **fine carved openwork** (dots, scales,
  cloud scrolls, lattice) that let lamp light through; thin dark outline `#1E1208`.
- Proportions: head ≈ 1/6 of height; long torso; slim limbs. Profile or ¾ profile only.
- Joints pinned with small round rivets (shoulder, elbow, wrist, hip, knee, neck). Thin control
  rods run from the neck and both hands down out of frame; they are **hidden in the default
  Cinematic mode** and shown only in Traditional Theater mode (see SKILL.md, *Stage modes*).
- Faces follow **Chinese opera face-paint color logic** (a convention, not a copy of any production):
  red = loyalty and courage, black = fierce honesty, white = cunning, gold = gods/emperors,
  plain skin = ordinary or gentle people.
- Faces don't animate. Each named puppet has 2–3 **swappable heads** at most (calm, angry/shouting,
  wounded/dying), used sparingly for key beats.
- Ground rule: puppets stand on the stage strip; feet never float or sink into it.

## Main cast (Episode 1 onward)

### Liu Bei 刘备 — the humble heir
- **Locked description**: shadow puppet, calm pale-skin face with a long thin black beard and
  serene almond eye, scholar's black cap with two side flaps, long cream-white robe `#E8DCC0` with
  fine cloud-scroll carving, sage-green sash `#6F8A5A`, very long arms reaching past the knees,
  holds a pair of twin swords at his side in battle.
- Personality in posture: upright, slight forward bow when speaking; open palms.

### Guan Yu 关羽 — the loyal one
- **Locked description**: shadow puppet, deep red face `#A3261C` with long flowing black beard to the
  chest, narrow phoenix eyes, green headscarf `#2F6B3E`, green battle robe over carved scale armor,
  tall; carries the Green Dragon Crescent Blade (long polearm with a curved blade and a dragon head).
- Posture: very still, chin raised, one hand stroking the beard.

### Zhang Fei 张飞 — the fierce one
- **Locked description**: shadow puppet, black-and-white painted fierce face with round staring eyes
  and bristling black whiskers, black leopard-pattern headband, dark armor `#2A2420` with carved
  scale openwork, broad shoulders and barrel chest; carries the Serpent Spear (long spear with a
  wavy snake blade).
- Posture: leans forward, arms wide, stomps; the most rod movement of anyone.

### Zhang Jue 张角 — leader of the Yellow Turbans
- **Locked description**: shadow puppet, gaunt plain face with a thin grey beard, yellow headscarf
  `#D9A520`, yellow Daoist robe with carved talisman symbols, holds a nine-section staff topped with
  a gourd.

### Emperor Ling 汉灵帝
- **Locked description**: shadow puppet, gold-painted face, imperial mianguan crown with bead
  strings in front, black-and-gold robe with carved dragons, seated on a stepped throne.

### Zhang Rang 张让 — chief eunuch (leader of the Ten Attendants)
- **Locked description**: shadow puppet, white-painted smooth beardless face with a thin smile, tall
  black court hat, plum-purple robe `#5B2B4A` with lattice carving, long sleeves hiding the hands.

### Cao Cao 曹操 (first appears Ch. 1)
- **Locked description**: shadow puppet, white-painted face with sharp eyes and a short black
  moustache and goatee, black lacquered helmet with a red plume, red cloak `#8C1F1F` over dark
  armor with carved cloud scrolls.

### Lu Zhi 卢植 — Liu Bei's teacher
- **Locked description**: shadow puppet, plain face with a white beard, official's black cap,
  dark blue robe `#2F3E5C`.

## Later principals (design now, introduce when they appear)

| Character | Face | Signature |
|---|---|---|
| Dong Zhuo 董卓 | white, heavy jowls | huge belly, gold armor, black-and-red robes |
| Lu Bu 吕布 | plain heroic face | pheasant-feather crown with two long plumes, Sky Piercer halberd, red horse Red Hare |
| Zhuge Liang 诸葛亮 | plain, calm | scholar's cap, white crane-feather fan, light blue-grey robe |
| Zhao Yun 赵云 | plain, young | white armor and cloak, silver spear, white horse |
| Sun Jian / Sun Quan 孙坚/孙权 | plain / purple-tinted beard | red-and-gold Wu armor; Sun Quan with green eyes per legend |
| Yuan Shao 袁绍 | plain, haughty | gold armor, banner bearers behind |

## Extras

- **Peasants**: undyed tan cut-out `#B59863` with simple carving, topknots; 6 variants, recolor only.
- **Yellow Turbans**: same bodies + yellow headscarves `#D9A520`; used in crowds of 30–300.
- **Han soldiers**: red-brown armor `#7A2E1E`, spears; **eunuchs**: purple and black court robes.
- Horses: carved flat horses (two belly rods in Theater mode), chestnut `#8A5A3B`, dark `#2A2420` or white `#E2D8C4`
  (the oath's white horse); riders are separate pieces parented to the saddle. Withers at about a
  standing puppet's shoulder height. Saddle cloth with a fret band, breast strap, bridle to the bit.
- Carriages: two-wheeled Han carriage with a lattice-carved box, big spoked wheels (radius ≈ a
  third of a puppet's height), umbrella canopy on a pole, two shafts curving up to a yoke on the
  horse's withers; the driver sits in the box with the reins to the bit.

## Animals and carts (locked designs, `lantern/mount.mjs`)

**Animals**: carved flat, riveted, two belly rods in Theater mode.
- **Horses**: chestnut (Guan Yu), white (Liu Bei), dark (Zhang Fei), bay (Cao Cao). Arched neck, carved mane strokes, gold bridle, bit ring.
- **Mule**: grey-brown, long upright ears, short brush mane, tufted tail. Smaller than a horse (scale 1.22 vs. 1.45).
- **Ox**: brown or black, shoulder hump, dewlap folds, pale crescent horns, nose ring, short sturdy legs with cloven hooves (scale 1.5).

| Cart | Locked look | Job |
|---|---|---|
| **Official 轺车** | Small lattice box, blue cloud-pattern umbrella on a gold pole, 20-spoke wheels, curved shafts | Officials, envoys, scholars |
| **War chariot 战车** | Red lacquered box with dragon openwork and a gold dragon roundel, spear rack, red 漢 pennant, 18-spoke wheels, four horses on one pole | Battles, charges |
| **Canopy chariot 安车** | Black lacquer box with a raised front shield, wide imperial-yellow umbrella with red tassels, 30-spoke wheels, four white horses | Emperor, lords, processions |
| **Covered cart 辎车** | Brown lattice cabin, arched blue cloth roof with front awning, green curtains, side window showing the passenger, tall 18-spoke wheels, horizontal shafts, mule | Families, women, long journeys |
| **Pavilion carriage 辇** | Red lattice walls with gold posts, black tiled hip roof with upturned eaves and flame finials, white horse | Court ladies, the Empress, a regent |
| **Prisoner cart 槛车** | Wooden cage of square posts on a plank bed, heavy 12-spoke wheels, ox | Arrests (Lu Zhi, Ch. 1) |
| **Ox cart 牛车** | Plank bed with sacks, a wine jar and rope lashing, heavy 10-spoke wheels, black ox | Grain, supplies, refugees |

**Drivers:**
- Seated inside the box: `official`, `canopy`.
- Standing charioteer with a warrior behind: `war`.
- Perched on the near shaft or the bed front, thighs forward and shins hanging: `covered`, `palace`, `cage`, `ox`.

Reins always run hand → terret ring → bit; an ox has a lead rope to the nose ring.

## Never

- No 3D rotation of a puppet, no lip sync, no blinking.
- No modern objects or shapes (caps that read as baseball caps, zippers, glasses).
- No copying of any specific film, TV, game or other channel's character designs.


## Motion-compatible puppet construction (V2 addition)
- Assign a stable puppet ID and local pivot coordinates for neck, shoulders, elbows, wrists, hips, knees and ankles. Keep appearance and locked descriptions unchanged.
- Maintain separate draw order for body, limbs, rods, mounts and carried props; pivot transformations must not detach a hand from its rod or a rider from the saddle.
- For walking, use planted-foot contact intervals and a short recovery arc. Stylized gliding is acceptable only when the feet do not visibly skate relative to the stage.
- Horses require shoulder/hip/hoof pivots, a consistent gait cycle, and explicit harness attachment anchors; a horse and carriage must never be animated as unrelated sprites.
- Props that are grasped, pushed, pulled, worn or ridden inherit the appropriate attachment transform, unless a deliberate release is shown.
- Preserve flat 2D silhouette, side/three-quarter profile, articulated rivets and unanimated faces;
  control rods only in Traditional Theater mode.

## Knee joint and kneeling / sitting poses

Main characters have a pinned knee (rivet) between thigh and shin. Under a long robe the knee is hidden while
standing and appears as soon as the leg bends.

| Pose | Use | Legs (thigh / shin, ° from straight down, + forward) |
|---|---|---|
| `kneel` | A warrior's salute, receiving an order | Far: −4 / −92 (knee down). Near: 78 / −4 (foot planted) |
| `kneelBoth` | Before the emperor, at the altar, the oath | Both about 6 / −89 |
| `kowtow` | Submission, begging, mourning | Both about 42 / −87; lean 52 |
| `sitHeels` (跪坐) | Indoor sitting on a mat (Han custom): councils, feasts, study | Both about 88 / −85 |
| `sitStool` + `seatY` | Benches, camp stools | Both about 86 / 4 |
| `crouch` | Ambush, ready to spring | Both about 67 / −38 |

The body drops until the lowest knee or boot sole rests on the floor (or the hips rest on `seatY`). The robe hem
stops at the floor and, when the thigh comes forward, drapes over it. Kneel down or rise with
`blendPose('stand', 'kneelBoth', k)`, so the knee bends through every frame.

## Natural poses (`POSES` in `lantern/lantern.mjs`, preview sheet `poses-natural`)

All are built on the jointed knee. Hand positions for new poses can be solved with `armTo([x, y])`
(body frame, puppet units: neck at [0, −500], hips at [0, −250]).

| Group | Pose | Use |
|---|---|---|
| Greeting | `salute` (拱手) | Cupped hands at the chest: meeting, thanks, taking leave |
| | `bowGong` (揖) | Deep bow with cupped hands: to a superior, to a host |
| | `beckon` | Calling someone over |
| Feeling | `think` | Hand to chin, other arm across the waist: the strategist weighing a plan |
| | `grief` | Weeping into the sleeves, head down |
| | `laugh` | Head thrown back, hands on the belly |
| | `rage` | Fist raised high, wide planted stance |
| | `shade` | Hand shading the eyes, looking far off (scouts, a horizon) |
| | `handsBehind` | Hands clasped behind: calm authority, pacing |
| Fighting | `fightReady` | Knees soft, weight low, both hands up |
| | `lunge` | Front knee over the foot, back leg long: a thrust or charge |
| | `stagger` | Wounded, hand to the chest, knees giving |
| Ground | `squat` | Heels down, at the campfire, inspecting tracks |
| | `sitCross` (盘腿) | Cross-legged on a mat, informal |
| | `sitGround` | Legs out, leaning back on the hands: exhausted after battle |
| Air | `jump` | Knees tucked, `air: 90` (height above the floor) |
| | `leap` | Striding over a gap, `air: 60` |
| Lying | `fallen` | On the back (lean −90): the dead and the defeated |
| | `prone` | Face down, arms out (lean 90) |

Stances that step (`fightReady`, `lunge`) carry `plant: 'far'` (the back boot never moves) and `weight`
(how far the hips go toward the front foot). Every pose stays inside the joint limits in `motion-physics.md`.

Lying poses rest on the torso and head (the lowest point of the whole puppet goes to the floor), so a
blend from `stagger` to `fallen` lowers the body through the fall. Use a gravity ease (k²) for falls and
the rod ease for everything else.

## Gaits (`GAITS` in `lantern/lantern.mjs`, preview sheet `gaits-sheet`)

Every gait is driven by distance travelled, so a planted foot never slides. Slowest to fastest:

| Gait | Step | Feel | Who |
|---|---|---|---|
| `shuffle` | 90 | Small steps, stooped | Eunuchs, the old, the exhausted |
| `sneak` | 100 | Crouched (hips 34 lower), tiptoe, arms still | Assassins, night escapes |
| `stroll` | 110 | Slow, upright, small arm swing | A garden, a scholar, a leisurely talk |
| `walk` | 140 | Ordinary walk | Default |
| `march` | 150 | High knee, upright, firm arm swing | Soldiers in step, parades |
| `stomp` | 150 | Heavy, high lift, leaning in | Zhang Fei, anger |
| `brisk` (`stride`) | 170 | Fast walk, long step | Heroes on a mission, urgency |
| `jog` | 190 | Light run, short flight | Messengers, servants hurrying |
| `run` | 240 | Running: bent pumping arms, flight 24% of the cycle | Fleeing, rushing to warn |
| `sprint` | 290 | All-out, leaning 19°, flight 36% | A charge on foot, a race for life |

Walking gaits always have a foot on the ground; `jog`, `run` and `sprint` leave the ground between
steps, hitch the robe up (`hem`) so the legs show, and swing bent arms. Arms always swing opposite to
the legs (near foot forward → near arm back).
