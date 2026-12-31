/**
 * All client-editable content lives here.
 * Brand, email and home details are PLACEHOLDERS until the client confirms them.
 */
export const brand = {
  name: "Al-Akbar",
  suffix: "Residences",
  email: "akbar000785@gmail.com",
};

export type Stop = {
  id: string;
  label: string;
  title: string;
  text: string;
  image: string;
  /** Pixel size of the image, used to locate the doorway on screen. */
  size: [number, number];
  /** Opening the camera moves through: left, top, right, bottom (0 to 1). */
  door?: [number, number, number, number];
  /** Horizontal focus (0 to 1) used when narrow screens crop the image. */
  focus: number;
  /**
   * Optional walkthrough clip, e.g. "/video/living.mp4". When set, scrolling
   * scrubs the clip instead of zooming the photo.
   */
  video?: string;
};

export const stops: Stop[] = [
  {
    id: "arrival",
    label: "Arrival",
    title: "Come home before you move in.",
    text: "Scroll to walk through the house, from the front door to the water.",
    image: "/photos/arrival.jpg",
    size: [1024, 576],
    door: [0.44, 0.59, 0.54, 0.79],
    focus: 0.49,
  },
  {
    id: "living",
    label: "Living",
    title: "The evening starts here.",
    text: "Dark oak underfoot, brass overhead, and the kitchen in sight of the sofa.",
    image: "/photos/living.jpg",
    size: [1024, 681],
    door: [0.5, 0.29, 0.62, 0.68],
    focus: 0.56,
  },
  {
    id: "bath",
    label: "Bath",
    title: "A bath with a horizon.",
    text: "Full-height glass beside the tub, and the bedroom one door away.",
    image: "/photos/bath.jpg",
    size: [1024, 681],
    door: [0.645, 0.31, 0.765, 0.78],
    focus: 0.6,
  },
  {
    id: "suite",
    label: "Suite",
    title: "Wake up to warm timber.",
    text: "A low bed, soft linen, and a quiet desk just past the door.",
    image: "/photos/suite.jpg",
    size: [1024, 682],
    door: [0.755, 0.17, 0.89, 0.69],
    focus: 0.72,
  },
  {
    id: "terrace",
    label: "Terrace",
    title: "And then, the water.",
    text: "You have seen it on a screen. Now come and stand here.",
    image: "/photos/terrace.jpg",
    size: [1024, 675],
    focus: 0.72,
  },
];

export const homes = [
  {
    name: "The Pavilion",
    note: "One floor, wrapped around its own pool deck.",
    facts: "3 bedrooms, pool, garden",
    image: "/photos/pavilion.jpg",
    alt: "Single-storey modern house with a pool deck at dusk",
  },
  {
    name: "Stone House",
    note: "Thick stone walls and a shaded veranda facing the water.",
    facts: "4 bedrooms, pool, lawn",
    image: "/photos/stone-house.jpg",
    alt: "Stone villa reflected in a blue swimming pool",
  },
  {
    name: "Palm Court",
    note: "Hidden by palms on every side, open only to the sky.",
    facts: "5 bedrooms, pool, palm garden",
    image: "/photos/aerial.jpg",
    alt: "Aerial view of a white-roofed house and pool among palms",
  },
  {
    name: "Timber House",
    note: "Black beams, double-height glass and a balcony over the door.",
    facts: "4 bedrooms, balcony, courtyard",
    image: "/photos/timber-house.jpg",
    alt: "Timber-framed house with glowing windows at night",
  },
];

export const steps = [
  {
    title: "Walk it here",
    text: "Take the tour as often as you like and note the rooms you want to see again.",
  },
  {
    title: "Tell us what matters",
    text: "Light, schools, a study with a door. We shortlist homes around your answer.",
  },
  {
    title: "Visit at dusk",
    text: "We show each home in the evening, when the lamps are on and you can feel how it lives.",
  },
];
