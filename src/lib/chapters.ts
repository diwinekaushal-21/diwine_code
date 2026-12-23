// The site is a fixed stage of full-screen chapters (no page scrolling).
// Order here = order on screen. `shape` is the cube structure shown behind it:
// 0 core · 1 tower · 2 chain links · 3 practice ring · 4 dot wave (cubes fold away) · 5 infinity · 6 brand mark · 8 Vega Rey robot (see three/voxels.ts)
// `navOnly: true` keeps a chapter out of the scroll flow and the left-side list:
// it opens only from the top nav / menu (About).
export const CHAPTERS = [
  { id: "top", label: "Future", shape: 0 },
  { id: "about", label: "About", shape: 6, navOnly: true },
  { id: "platform", label: "Innovation", shape: 1 },
  { id: "collaboration", label: "Collaboration", shape: 2 },
  { id: "solutions", label: "Excellence", shape: 3 },
  { id: "vega", label: "Vega Rey", shape: 8 },
  { id: "impact", label: "Impact", shape: 4 },
  { id: "voices", label: "Voices", shape: 4 },
  { id: "contact", label: "Legacy", shape: 5 },
] as const;

export type ChapterId = (typeof CHAPTERS)[number]["id"];
