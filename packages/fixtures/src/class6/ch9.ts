import type { ContentChapter } from "@vidya/contracts";
import { choice, numeric } from "./helpers";

const t1 = "c6-ch9-t1";
const t2 = "c6-ch9-t2";

export const ch9: ContentChapter = {
  id: "c6-ch9", number: 9, title: "Symmetry",
  topics: [
    {
      id: t1, title: "Line symmetry",
      sections: [
        { heading: "Mirror lines",
          body: "A **line of symmetry** (an axis) is a line where a mirror makes the figure match itself exactly. If you fold along it, every point lands on its matching point.\n\nPoints on the line stay where they are. A point off the line has a partner on the other side, at the **same perpendicular distance**. The segment joining the pair is cut in half by the line at a right angle.\n\nEqual areas are not enough. The diagonal of a non-square rectangle makes two triangles of equal area, but folding along it does not make them match, so it is not an axis.",
          keyPoints: ["Folding along an axis makes both halves match.", "Matching points are equal distances from the axis.", "Equal area alone does not make a mirror line."] },
        { heading: "Completing a symmetric figure",
          body: "To mirror a figure on a grid, take each point, move straight across to the axis, and go the same distance beyond it. Join the new points in the same order. Points on the axis stay put.\n\nFor a diagonal axis, count steps relative to the diagonal, not just left and right. A mirror image is also reversed in handedness. Sliding the same shape across the page makes a copy, not a mirror image.",
          visual: { kind: "symmetry_grid", cols: 6, rows: 4, cells: [[0, 0], [2, 0], [1, 1], [2, 2]], axis: "vertical" },
          example: { problem: "The left half of a figure on a 6 by 4 grid has 4 shaded squares. The axis is the vertical line in the middle. How many shaded squares are there after completing it?", steps: ["No shaded square is on the axis, because the axis runs between columns 3 and 4.", "Each of the 4 squares has one mirror partner on the right.", "4 + 4 = 8."], answer: "8" },
          keyPoints: ["Move to the axis, then the same distance beyond.", "Squares on the axis stay.", "A slide is not a reflection."] },
        { heading: "Counting lines of symmetry",
          body: "Equilateral triangle: 3. Isosceles triangle that is not equilateral: 1. Scalene triangle: 0. Rectangle that is not a square: 2. Square: 4. A regular polygon with $n$ sides has $n$ lines of symmetry. A circle has infinitely many through its centre.\n\nFor letters and designs, test the exact picture. A colour or a missing mark can remove a line of symmetry.",
          visual: { kind: "table", headers: ["Shape", "Lines of symmetry"], rows: [["Scalene triangle", "0"], ["Isosceles triangle", "1"], ["Equilateral triangle", "3"], ["Rectangle (not square)", "2"], ["Square", "4"], ["Regular hexagon", "6"], ["Circle", "Infinitely many"]] },
          keyPoints: ["Regular polygon with $n$ sides: $n$ lines.", "Rectangle: 2. Square: 4.", "Test the actual design, colours included."] }
      ],
      questions: [
        numeric(t1, 1, 1, "How many lines of symmetry does an equilateral triangle have?", "3", ["One goes from each vertex to the opposite side.", "Count the vertices."], [["Each of the 3 vertices gives a line through the midpoint of the opposite side."], ["So there are 3 lines. Answer: 3.", "3"]]),
        numeric(t1, 2, 1, "How many lines of symmetry does a square have?", "4", ["Two go through opposite corners.", "Two go through the middle of opposite sides."], [["2 diagonals and 2 lines through midpoints of opposite sides."], ["2 + 2 = 4. Answer: 4.", "2 + 2 = 4"]]),
        numeric(t1, 3, 1, "How many lines of symmetry does a rectangle that is not a square have?", "2", ["The diagonals are not lines of symmetry here.", "Use the lines joining midpoints of opposite sides."], [["Only the two lines joining midpoints of opposite sides work."], ["So there are 2 lines. Answer: 2.", "2"]]),
        numeric(t1, 4, 1, "How many lines of symmetry does a regular hexagon have?", "6", ["A regular polygon has as many lines as sides.", "How many sides does a hexagon have?"], [["A regular polygon with n sides has n lines of symmetry."], ["A hexagon has 6 sides, so 6 lines. Answer: 6.", "6"]]),
        choice(t1, 5, 2, "How many lines of symmetry does a scalene triangle have?", ["0", "1", "2", "3"], 0, ["All three sides are different.", "Can a fold match two different sides?"], [["In a scalene triangle no two sides or angles are equal, so no fold makes it match itself."], ["So there are none. Answer: 0.", "0"]]),
        choice(t1, 6, 2, "Is a diagonal of a non-square rectangle a line of symmetry?", ["Yes, it makes two equal triangles", "No, the halves match in area but not when folded", "Yes, always", "Only for a square"], 1, ["Fold the rectangle along a diagonal in your mind.", "Do the corners land on corners?"], [["Equal area is not enough. After folding, corners do not land on corners."], ["So no: the halves match in area but not when folded. Answer: No, the halves match in area but not when folded.", "No, the halves match in area but not when folded"]]),
        numeric(t1, 7, 2, "The left half of a figure on a 6 by 4 grid has 4 shaded squares, none on the axis. The vertical axis is in the middle. How many squares are shaded once the figure is completed?", "8", ["Each shaded square gets a mirror partner.", "Double the count."], [["No square is on the axis, so each one has a different partner square."], ["4 + 4 = 8. Answer: 8.", "4 + 4 = 8"]], { visual: { kind: "symmetry_grid", cols: 6, rows: 4, cells: [[0, 0], [2, 0], [1, 1], [2, 2]], axis: "vertical" } }),
        numeric(t1, 8, 2, "A point is 4 cm from a mirror line. How far is it from its mirror image (in cm)?", "8", ["The image is the same distance on the other side.", "Add both distances."], [["The image is 4 cm on the other side of the line."], ["4 + 4 = 8 cm. Answer: 8.", "4 + 4 = 8"]]),
        numeric(t1, 9, 2, "How many lines of symmetry does a regular pentagon have?", "5", ["A regular polygon has as many lines as sides.", "Count the sides."], [["A regular pentagon has 5 sides."], ["So it has 5 lines of symmetry. Answer: 5.", "5"]]),
        numeric(t1, 10, 3, "A regular polygon has 12 lines of symmetry. How many sides does it have?", "12", ["A regular polygon with n sides has n lines.", "Work backwards."], [["The number of lines equals the number of sides."], ["So it has 12 sides. Answer: 12.", "12"]])
      ],
      cards: [
        { front: "What is a line of symmetry?", back: "A line where folding makes the two halves match exactly, point for point." },
        { front: "Where is the mirror image of a point?", back: "On the other side of the axis, at the same perpendicular distance." },
        { front: "Lines of symmetry in a regular polygon with $n$ sides", back: "$n$ lines." },
        { front: "Lines of symmetry: square, rectangle, equilateral triangle", back: "Square 4. Rectangle (not square) 2. Equilateral triangle 3." },
        { front: "Does a diagonal of a non-square rectangle give a mirror line?", back: "No. The halves have equal area but do not fold onto each other." },
        { front: "How do you test a letter or design for symmetry?", back: "Check the exact design, including colours and marks. A fold must match every feature." }
      ]
    },
    {
      id: t2, title: "Rotational symmetry",
      sections: [
        { heading: "Turning a shape",
          body: "A **rotation** turns a figure about a fixed point, the **centre**, by an angle. The centre does not move. A shape has rotational symmetry if a turn of less than $360°$ puts it exactly on itself.\n\nA full turn of $360°$ always matches, so it does not count as a special turn on its own. A turn of $\\theta$ one way gives the same result as $360° - \\theta$ the other way.",
          visual: { kind: "angle", degrees: 90, label: "A square matches after each 90° turn" },
          keyPoints: ["The centre of rotation stays fixed.", "Less than 360° and it still matches: rotational symmetry.", "A full turn always matches."] },
        { heading: "Order of rotational symmetry",
          body: "Let $\\alpha$ be the **smallest** angle (more than 0°) that matches the shape. The matching turns are $\\alpha, 2\\alpha, \\ldots, 360°$. Counting the full turn once, the **order** is $\\frac{360°}{\\alpha}$.\n\nA square has $\\alpha = 90°$, so the order is 4. A non-square rectangle has $\\alpha = 180°$, so the order is 2. An equilateral triangle has $\\alpha = 120°$ and order 3. A shape with no match before $360°$ has order 1, which means no rotational symmetry. A plain circle matches every turn, so this rule does not apply to it.",
          visual: { kind: "table", headers: ["Shape", "Smallest angle", "Order"], rows: [["Equilateral triangle", "120°", "3"], ["Square", "90°", "4"], ["Rectangle (not square)", "180°", "2"], ["Regular hexagon", "60°", "6"], ["Scalene triangle", "none", "1"]] },
          example: { problem: "A shape matches itself after a turn of 40°, but not for any smaller turn. Find its order.", steps: ["Order = 360° ÷ smallest matching angle.", "360 ÷ 40 = 9."], answer: "9" },
          keyPoints: ["Order = 360° ÷ smallest matching angle.", "Count the full turn once.", "Order 1 means no rotational symmetry."] },
        { heading: "Mirror and turn are different tests",
          body: "Check reflection and rotation separately. A parallelogram with unequal adjacent sides and no right angle has a half-turn match about the point where its diagonals meet, but no mirror line.\n\nAn isosceles triangle that is not equilateral has one mirror line but no turn that matches. Colours or marks can reduce the symmetry of a design. Use tracing paper to test.",
          keyPoints: ["Test mirror lines and turns one at a time.", "Parallelogram: turn yes, mirror no.", "Isosceles triangle: mirror yes, turn no."] }
      ],
      questions: [
        numeric(t2, 1, 1, "What is the smallest angle (in degrees) that turns a square onto itself?", "90", ["How many equal turns make a full 360°?", "A square has 4 matching positions."], [["A square matches 4 times in a full turn, at equal angles."], ["360 ÷ 4 = 90°. Answer: 90.", "360 \\div 4 = 90"]]),
        numeric(t2, 2, 1, "What is the order of rotational symmetry of a square?", "4", ["Order = 360 ÷ smallest matching angle.", "The smallest angle is 90°."], [["Order = 360° ÷ 90°."], ["360 ÷ 90 = 4. Answer: 4.", "360 \\div 90 = 4"]]),
        numeric(t2, 3, 1, "What is the order of rotational symmetry of a rectangle that is not a square?", "2", ["The smallest matching turn is 180°.", "360 ÷ 180."], [["A half-turn of 180° matches, but no smaller turn does."], ["360 ÷ 180 = 2. Answer: 2.", "360 \\div 180 = 2"]]),
        numeric(t2, 4, 2, "What is the smallest angle (in degrees) that turns an equilateral triangle onto itself?", "120", ["It has 3 matching positions in a full turn.", "360 ÷ 3."], [["Order 3 means 3 equal matching turns in 360°."], ["360 ÷ 3 = 120°. Answer: 120.", "360 \\div 3 = 120"]]),
        numeric(t2, 5, 2, "What is the smallest angle (in degrees) that turns a regular hexagon onto itself?", "60", ["A hexagon has 6 matching positions.", "360 ÷ 6."], [["The order of a regular hexagon is 6."], ["360 ÷ 6 = 60°. Answer: 60.", "360 \\div 6 = 60"]]),
        numeric(t2, 6, 2, "A shape matches itself after a turn of 40° and for no smaller turn. What is its order of rotational symmetry?", "9", ["Order = 360 ÷ smallest angle.", "Divide 360 by 40."], [["The smallest matching angle is 40°."], ["360 ÷ 40 = 9. Answer: 9.", "360 \\div 40 = 9"]]),
        choice(t2, 7, 2, "An isosceles triangle that is not equilateral has which symmetry?", ["One mirror line and no turn symmetry", "Three mirror lines", "A half-turn only", "No symmetry at all"], 0, ["Fold it down the middle.", "Does any turn under 360° match?"], [["Folding along the line from the apex to the middle of the base matches the halves. No turn smaller than 360° matches."], ["Answer: One mirror line and no turn symmetry.", "One mirror line and no turn symmetry"]]),
        choice(t2, 8, 2, "A parallelogram has unequal adjacent sides and no right angle. Which statement is true?", ["It has a half-turn symmetry but no mirror line", "It has two mirror lines", "It has no symmetry of any kind", "It has four mirror lines"], 0, ["Turn it 180° about the middle.", "Try folding along a diagonal."], [["A half-turn about the point where the diagonals meet matches it. A fold along a diagonal does not."], ["Answer: It has a half-turn symmetry but no mirror line.", "It has a half-turn symmetry but no mirror line"]]),
        numeric(t2, 9, 3, "A wheel has 7 identical arms spread evenly round its centre. What is its order of rotational symmetry?", "7", ["Each arm can replace the next.", "Count the matching positions."], [["There are 7 positions where the arms line up."], ["So the order is 7. Answer: 7.", "7"]]),
        choice(t2, 10, 3, "Which shape has order of rotational symmetry 1?", ["Square", "Equilateral triangle", "Scalene triangle", "Regular hexagon"], 2, ["Order 1 means no match before 360°.", "Which has no turn that works?"], [["The square, equilateral triangle and hexagon all match at turns less than 360°."], ["The scalene triangle matches only after a full turn, so its order is 1. Answer: Scalene triangle.", "Scalene triangle"]])
      ],
      cards: [
        { front: "What is the centre of rotation?", back: "The fixed point the shape turns about. It does not move." },
        { front: "Order of rotational symmetry", back: "$\\frac{360°}{\\alpha}$, where $\\alpha$ is the smallest matching turn." },
        { front: "Order and smallest angle: square, rectangle, equilateral triangle", back: "Square 4 and 90°. Rectangle 2 and 180°. Equilateral triangle 3 and 120°." },
        { front: "What does order 1 mean?", back: "No match before a full turn: no rotational symmetry." },
        { front: "Mirror and rotation: parallelogram", back: "Half-turn symmetry about the diagonals' meeting point, but no mirror line." },
        { front: "Does a circle have a finite order?", back: "No. It matches every turn about its centre, so the 360 ÷ angle rule does not apply." }
      ]
    }
  ]
};
