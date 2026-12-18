// Render a Lantern motion test to MP4: node lantern/animate.mjs out.mp4 [oath|walk|road|gaits|poses|jumps] [--captions] [--theater]
import { oath, OATH_DUR, walk, WALK_DUR, road, ROAD_DUR, gaitLadder, GAITS_DUR, poseFlow, POSES_DUR, jumps, JUMPS_DUR } from './scenes.mjs';
import { TEXT, STAGE } from './lantern.mjs';
import { renderClip } from './clip.mjs';
if (process.argv.includes('--captions')) TEXT.captions = true;   // captions are off by default
if (process.argv.includes('--theater')) STAGE.mode = 'theater';   // Cinematic (no rods) is the default
const CLIPS = { oath: [oath, OATH_DUR], walk: [walk, WALK_DUR], road: [road, ROAD_DUR], gaits: [gaitLadder, GAITS_DUR], poses: [poseFlow, POSES_DUR], jumps: [jumps, JUMPS_DUR] };
const [scene, DUR] = CLIPS[process.argv.slice(3).find((a) => !a.startsWith('--')) || 'oath'];
console.log(await renderClip(scene, DUR, process.argv[2] || 'oath-motion-test.mp4'));
