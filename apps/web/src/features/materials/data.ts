export const CLASS5_MATERIALS = [
  {
    id: "moving-beyond-thousands",
    docId: "material-moving-beyond-thousands",
    title: "Moving Beyond Thousands",
    source: "/materials/we-the-travellers/01-moving-beyond-thousands/code.html",
  },
  {
    id: "which-city-has-more-explorers",
    docId: "material-which-city-has-more-explorers",
    title: "Which City Has More Explorers?",
    source: "/materials/we-the-travellers/02-which-city-has-more-explorers/code.html",
  },
  {
    id: "building-the-ultimate-destination",
    docId: "material-building-the-ultimate-destination",
    title: "Building the Ultimate Destination",
    source: "/materials/we-the-travellers/03-building-the-ultimate-destination/code.html",
  },
  {
    id: "the-journey-ahead",
    docId: "material-the-journey-ahead",
    title: "The Journey Ahead",
    source: "/materials/we-the-travellers/04-the-journey-ahead/code.html",
  },
  {
    id: "practice-and-revision",
    docId: "material-practice-and-revision",
    title: "Practice & Revision",
    source: "/materials/we-the-travellers/05-practice-and-revision/code.html",
  },
] as const;

/** Class 6 lessons (Stitch designs, VIDYA tokens, light/dark aware). docId follows the contract: material-class6-chN. */
export const CLASS6_MATERIALS = [
  {
    id: "class6-ch1",
    docId: "material-class6-ch1",
    title: "Patterns in Mathematics",
    source: "/materials/class6/ch1.html",
  },
  {
    id: "class6-ch2",
    docId: "material-class6-ch2",
    title: "Lines and Angles",
    source: "/materials/class6/ch2.html",
  },
  {
    id: "class6-ch3",
    docId: "material-class6-ch3",
    title: "Number Play",
    source: "/materials/class6/ch3.html",
  },
  {
    id: "class6-ch4",
    docId: "material-class6-ch4",
    title: "Data Handling and Presentation",
    source: "/materials/class6/ch4.html",
  },
  {
    id: "class6-ch5",
    docId: "material-class6-ch5",
    title: "Prime Time",
    source: "/materials/class6/ch5.html",
  },
  {
    id: "class6-ch6",
    docId: "material-class6-ch6",
    title: "Perimeter and Area",
    source: "/materials/class6/ch6.html",
  },
  {
    id: "class6-ch7",
    docId: "material-class6-ch7",
    title: "Fractions",
    source: "/materials/class6/ch7.html",
  },
  {
    id: "class6-ch8",
    docId: "material-class6-ch8",
    title: "Playing with Constructions",
    source: "/materials/class6/ch8.html",
  },
  {
    id: "class6-ch9",
    docId: "material-class6-ch9",
    title: "Symmetry",
    source: "/materials/class6/ch9.html",
  },
  {
    id: "class6-ch10",
    docId: "material-class6-ch10",
    title: "The Other Side of Zero",
    source: "/materials/class6/ch10.html",
  },
] as const;

/** Every registered material; routes resolve against this list. Use the per-grade lists for navigation. */
export const STITCH_MATERIALS = [...CLASS5_MATERIALS, ...CLASS6_MATERIALS] as const;

export function materialRoute(docId: string) {
  const material = STITCH_MATERIALS.find((item) => item.docId === docId);
  return material ? `/app/materials/${material.id}` : `/app/notebook/${docId}`;
}
