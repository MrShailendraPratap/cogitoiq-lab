export interface ShortLabMeta {
  slug: string;
  title: string;
  category: string;
  accent: string;
  subtitle: string;
  shortUrl: string;
  shortLabel: string;
  whyBullets: { heading: string; detail: string }[];
}

export const SHORT_LABS: Record<string, ShortLabMeta> = {
  "gravity-well": {
    slug: "gravity-well",
    title: "Gravity Well & Spacetime Curvature",
    category: "Space & Physics",
    accent: "#38BDF8",
    subtitle:
      "Drag to orbit and tune Mass Scale, Orbital Velocity, and Time Dilation to see how massive objects bend spacetime.",
    shortUrl: "https://www.youtube.com/@CogitoiQ/shorts",
    shortLabel: "Watch Gravity Well Short",
    whyBullets: [
      {
        heading: "Mass tells spacetime how to curve.",
        detail:
          "Rather than pulling across empty space with an invisible string, a heavy object indents the geometry around it—just like increasing the Mass Scale slider deepens the wireframe funnel.",
      },
      {
        heading: "Curvature dictates orbital speed.",
        detail:
          "Bodies traveling near the steep throat must move faster (Kepler’s laws) to avoid spiraling inward, which is why the amber inner trail whips around far quicker than the outer coral ring.",
      },
      {
        heading: "Gravity slows down local clocks.",
        detail:
          "Deeper inside a gravitational potential well, proper time ticks more slowly relative to a distant observer—an effect GPS satellites compensate for every single day.",
      },
    ],
  },
  "octopus-camouflage": {
    slug: "octopus-camouflage",
    title: "Octopus Chromatophore Camouflage",
    category: "Marine Biology",
    accent: "#FF5442",
    subtitle:
      "Switch seabed biomes and watch thousands of simulated pigment sacs rapidly rewrite skin pattern, contrast, and hue.",
    shortUrl: "https://www.youtube.com/@CogitoiQ/shorts",
    shortLabel: "Watch Octopus Camouflage Short",
    whyBullets: [
      {
        heading: "Muscles control pixel-like pigment sacs.",
        detail:
          "Each chromatophore is an elastic sac of pigment ringed by radial muscles. When the octopus fires a neuron, the muscles pull open the sac in milliseconds to expose vibrant color.",
      },
      {
        heading: "Iridophores bend ambient light.",
        detail:
          "Beneath chromatophores sit reflective stacks of proteins that scatter blues and cyans passively, helping the skin shimmer against shifting underwater caustics.",
      },
      {
        heading: "Skin acts as a distributed display.",
        detail:
          "Two-thirds of an octopus’s neurons live in its arms and skin—allowing rapid localized pattern matching without bottlenecking every reflex through its central brain.",
      },
    ],
  },
  "monte-carlo": {
    slug: "monte-carlo",
    title: "Estimating π with Random Darts",
    category: "Probability & Math",
    accent: "#F5A623",
    subtitle:
      "Throw random points inside a unit square and watch the ratio hitting the inscribed circle converge on 3.14159.",
    shortUrl: "https://www.youtube.com/@CogitoiQ/shorts",
    shortLabel: "Watch Monte Carlo Short",
    whyBullets: [
      {
        heading: "Geometry turns into probability.",
        detail:
          "A circle of radius 1 has area π, while the bounding square has area 4. Therefore, a uniformly random dart lands inside the circle with probability exactly π / 4.",
      },
      {
        heading: "The Law of Large Numbers smooths noise.",
        detail:
          "With only 100 darts, your estimate swings wildly. As you pass thousands of samples, random clustering cancels out and the estimate hugs π steadily closer.",
      },
      {
        heading: "Error shrinks with the square root of N.",
        detail:
          "To cut Monte Carlo error by 10×, you need 100× more samples—the same trade-off used in weather forecasting, financial risk modeling, and ray-traced 3D graphics.",
      },
    ],
  },
};

export const SHORT_LAB_LIST = Object.values(SHORT_LABS);
