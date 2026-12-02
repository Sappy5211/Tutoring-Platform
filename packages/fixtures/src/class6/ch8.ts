import type { ContentChapter } from "@vidya/contracts";
import { choice, numeric } from "./helpers";

const t1 = "c6-ch8-t1";
const t2 = "c6-ch8-t2";
const t3 = "c6-ch8-t3";

export const ch8: ContentChapter = {
  id: "c6-ch8", number: 8, title: "Playing with Constructions",
  topics: [
    {
      id: t1, title: "Circles and the compass",
      sections: [
        { heading: "Centre, radius and arc",
          body: "A **circle** is the set of all points at the same distance from a fixed point, the **centre** $O$. That distance is the **radius** $r$. A part of a circle is an **arc**. A line segment through the centre with both ends on the circle is a **diameter**, and its length is $2r$.\n\nThe circle itself is only the curved boundary. The filled region inside is a different thing, called a disc.",
          visual: { kind: "table", headers: ["Part", "What it is", "Example if r = 6 cm"], rows: [["Radius", "Centre to a point on the circle", "6 cm"], ["Diameter", "Through the centre, edge to edge", "12 cm"], ["Arc", "A piece of the circle", "A curved part"]] },
          keyPoints: ["Every point on a circle is $r$ from the centre.", "Diameter = 2 × radius.", "A circle is the boundary only."] },
        { heading: "Using a compass",
          body: "Use a ruler to set the compass opening to the radius. Put the pointed tip on the centre and swing the pencil. Keep the same opening while you draw.\n\nWith the opening unchanged you can also copy a length onto a line or ray. To draw a semicircle on a segment, find the **midpoint** of the segment, make it the centre, and use half the segment length as the radius.",
          example: { problem: "You must draw a semicircle on a segment 14 cm long. What radius and centre do you use?", steps: ["The centre is the midpoint of the segment.", "The radius is half the length: 14 ÷ 2 = 7 cm."], answer: "Centre at the midpoint, radius 7 cm" },
          keyPoints: ["The ruler sets the compass opening.", "Do not change the opening while drawing an arc.", "Find the centre and radius of each curve separately."] },
        { heading: "Reproducing a shape",
          body: "To copy a drawing made of arcs and lines, work out the centre, radius, start and end of every arc. Guessing a centre from how the outline looks can give a different shape.\n\nJoin straight pieces and arcs at the exact end points.",
          keyPoints: ["Name each arc's centre, radius and ends.", "Do not guess centres by eye.", "Check each end point meets the next piece."] }
      ],
      questions: [
        numeric(t1, 1, 1, "A circle has radius 6 cm. What is its diameter (in cm)?", "12", ["Diameter is twice the radius.", "Double 6."], [["Diameter = 2 × radius."], ["2 × 6 = 12 cm. Answer: 12.", "2 \\times 6 = 12"]]),
        numeric(t1, 2, 1, "A circle has diameter 18 cm. What is its radius (in cm)?", "9", ["Radius is half the diameter.", "18 ÷ 2."], [["Radius = diameter ÷ 2."], ["18 ÷ 2 = 9 cm. Answer: 9.", "18 \\div 2 = 9"]]),
        choice(t1, 3, 1, "What is an arc?", ["A part of a circle", "The centre of a circle", "A line through the centre", "The area inside a circle"], 0, ["Think of drawing only part of a circle.", "It is a curved piece."], [["An arc is a curved piece of the boundary."], ["So an arc is a part of a circle. Answer: A part of a circle.", "A part of a circle"]]),
        numeric(t1, 4, 2, "You draw a semicircle on a segment 14 cm long, using its midpoint as centre. What radius do you set on the compass (in cm)?", "7", ["The segment is the diameter.", "Halve it."], [["The radius is half of the segment length."], ["14 ÷ 2 = 7 cm. Answer: 7.", "14 \\div 2 = 7"]]),
        choice(t1, 5, 2, "Which tool do you use to set the opening of a compass to 5 cm?", ["Protractor", "Ruler", "Set square", "Eraser"], 1, ["You need to measure a length.", "The compass opening is the radius."], [["A length is measured with a ruler, so the ruler sets the compass opening."], ["Answer: Ruler.", "Ruler"]]),
        choice(t1, 6, 2, "Which statement is correct?", ["A circle includes all points inside it", "A circle is only the curved boundary", "A circle has a radius but no centre", "An arc is the whole circle"], 1, ["Think of a ring and a coin.", "A circle is like the ring."], [["The circle is the boundary only. The filled part is the disc."], ["Answer: A circle is only the curved boundary.", "A circle is only the curved boundary"]]),
        numeric(t1, 7, 3, "The compass is set to 5 cm. A circle is drawn and two points A and B are on opposite ends of a line through the centre. How far apart are A and B (in cm)?", "10", ["A and B are ends of a diameter.", "Diameter = 2 × radius."], [["AB is a diameter, so AB = 2 × 5."], ["AB = 10 cm. Answer: 10.", "2 \\times 5 = 10"]]),
        choice(t1, 8, 3, "To copy a shape made of several arcs, what should you find first?", ["How round it looks", "The centre and radius of each arc", "Only the outer outline", "The area"], 1, ["Each arc has its own centre.", "Guessing from the outline can change the shape."], [["Each arc comes from its own centre and radius."], ["So find the centre and radius of each arc. Answer: The centre and radius of each arc.", "The centre and radius of each arc"]])
      ],
      cards: [
        { front: "Define a circle", back: "All points at one fixed distance (the radius) from a fixed point (the centre)." },
        { front: "Radius and diameter", back: "Diameter = 2 × radius. Radius = diameter ÷ 2." },
        { front: "What is an arc?", back: "A part of a circle." },
        { front: "Which tool sets a compass opening?", back: "A ruler. Keep the opening fixed while drawing." },
        { front: "How do you draw a semicircle on a segment?", back: "Centre at the midpoint, radius half the segment length." },
        { front: "Is the inside of a circle part of the circle?", back: "No. The circle is the boundary. The inside is the disc." }
      ]
    },
    {
      id: t2, title: "Rectangles, squares and diagonals",
      sections: [
        { heading: "Rectangles and squares",
          body: "A **rectangle** is a four-sided shape with four right angles. Its opposite sides are equal and parallel. A **square** is a rectangle whose sides are all equal.\n\nName the corners in order around the shape: ABCD. Then AB and BC are adjacent, AB and CD are opposite, and AC and BD are the **diagonals**.\n\nFour equal sides alone describe a rhombus, which need not be a square. A tilted square is still a square.",
          keyPoints: ["Rectangle: four right angles, opposite sides equal.", "Square: a rectangle with equal sides.", "Diagonals join corners that are not neighbours."] },
        { heading: "Drawing a rectangle",
          body: "To draw a rectangle with length $l$ and width $w$:\n\n1. Draw $AB = l$.\n2. At $A$ and at $B$ draw rays at 90° to $AB$, on the same side.\n3. On each ray mark a point at distance $w$ from the base. Call them $D$ and $C$.\n4. Join $D$ to $C$ and check all four angles and the opposite sides.\n\nFor a square use $w = l$.",
          visual: { kind: "angle", degrees: 90, label: "90° at A and at B" },
          keyPoints: ["Draw both right-angle rays on the same side.", "Mark equal widths from the base.", "Check angles and opposite sides."] },
        { heading: "Diagonals",
          body: "The diagonals of a rectangle are **equal** in length and **bisect** (cut in half) each other. One diagonal cuts a rectangle into two matching right triangles.\n\nThe diagonals of a square are also at right angles, and they cut each corner into two $45°$ angles. In a rectangle, the two parts of a corner always add to $90°$.\n\nTo build a rectangle from side $AB = s$ and diagonal $AC = d$, you need $d > s$. Draw a perpendicular at $B$, then swing an arc of radius $d$ from $A$ to meet it at $C$.",
          example: { problem: "In a rectangle a diagonal splits one corner into 35° and another angle. Find the other angle.", steps: ["The two parts add up to the corner angle, 90°.", "90° − 35° = 55°."], answer: "55°" },
          keyPoints: ["Rectangle diagonals are equal and bisect each other.", "Corner parts add up to 90°.", "Side and diagonal need d > s."] }
      ],
      questions: [
        choice(t2, 1, 1, "Which description fits a rectangle?", ["Four equal sides only", "Four right angles", "Three right angles", "Two equal sides"], 1, ["Think of the corners.", "A rectangle's corners are all the same."], [["A rectangle has four right angles. Four equal sides alone gives a rhombus."], ["Answer: Four right angles.", "Four right angles"]]),
        numeric(t2, 2, 1, "In rectangle ABCD, AB = 8 cm. How long is the opposite side CD (in cm)?", "8", ["Opposite sides of a rectangle are equal.", "CD is opposite AB."], [["Opposite sides are equal."], ["CD = AB = 8 cm. Answer: 8.", "8"]]),
        numeric(t2, 3, 1, "The diagonal AC of a rectangle ABCD is 13 cm. How long is the other diagonal BD (in cm)?", "13", ["Rectangle diagonals are equal.", "BD matches AC."], [["Both diagonals of a rectangle are equal in length."], ["BD = 13 cm. Answer: 13.", "13"]]),
        choice(t2, 4, 2, "A quadrilateral has four equal sides. Must it be a square?", ["Yes, always", "No, it could be a rhombus that is not a square", "Yes, if it is tilted", "No, it must be a rectangle"], 1, ["A square needs right angles too.", "Think of a squashed square."], [["Equal sides do not force right angles."], ["So it could be a rhombus that is not a square. Answer: No, it could be a rhombus that is not a square.", "No, it could be a rhombus that is not a square"]]),
        numeric(t2, 5, 2, "A diagonal of a square splits a corner into two equal angles. How large is each angle (in degrees)?", "45", ["A corner of a square is 90°.", "Equal halves."], [["The corner is 90°, split into two equal parts."], ["90° ÷ 2 = 45°. Answer: 45.", "90 \\div 2 = 45"]]),
        choice(t2, 6, 2, "You want a rectangle with side AB = 5 cm and diagonal AC = d. Which value of d works?", ["4 cm", "5 cm", "6 cm", "2 cm"], 2, ["The diagonal is the longest line in the rectangle.", "It must be longer than the side."], [["The diagonal must be longer than the side 5 cm. 4, 5 and 2 are not longer."], ["So 6 cm works. Answer: 6 cm.", "6 cm"]]),
        numeric(t2, 7, 2, "In a rectangle, a diagonal splits one corner into 35° and another angle. Find the other angle (in degrees).", "55", ["A rectangle's corner is 90°.", "Subtract 35 from 90."], [["The two parts add to 90°."], ["90° − 35° = 55°. Answer: 55.", "90 - 35 = 55"]]),
        numeric(t2, 8, 2, "The diagonals of a rectangle meet at O. The diagonal AC is 10 cm. How long is AO (in cm)?", "5", ["The diagonals bisect each other.", "AO is half of AC."], [["O is the midpoint of AC."], ["AO = 10 ÷ 2 = 5 cm. Answer: 5.", "10 \\div 2 = 5"]]),
        numeric(t2, 9, 3, "A 12 cm by 5 cm rectangle is cut along a diagonal into two triangles. Find the area of one triangle (in cm²).", "30", ["The two triangles match.", "Half the rectangle area."], [["Rectangle area = 12 × 5 = 60 cm²."], ["One triangle is half: 60 ÷ 2 = 30 cm². Answer: 30.", "60 \\div 2 = 30"]]),
        choice(t2, 10, 3, "In rectangle ABCD which pair of sides is opposite?", ["AB and BC", "AB and CD", "AB and AD", "AC and BD"], 1, ["Go around the corners A, B, C, D.", "Opposite sides do not share a corner."], [["AB shares corners with BC and AD. AC and BD are diagonals."], ["AB and CD share no corner, so they are opposite. Answer: AB and CD.", "AB and CD"]])
      ],
      cards: [
        { front: "Properties of a rectangle", back: "Four right angles. Opposite sides equal and parallel. Diagonals equal and bisect each other." },
        { front: "How is a square different from a rectangle?", back: "A square is a rectangle with all four sides equal." },
        { front: "Do four equal sides make a square?", back: "No. It could be a rhombus. A square also needs right angles." },
        { front: "A square's diagonal splits a corner into...", back: "Two angles of 45°." },
        { front: "When can you build a rectangle from side $s$ and diagonal $d$?", back: "When $d > s$." },
        { front: "What are the diagonals of ABCD?", back: "AC and BD, the segments joining opposite corners." }
      ]
    },
    {
      id: t3, title: "Equal distances",
      sections: [
        { heading: "Points the same distance from A and B",
          body: "Draw a circle of radius $r$ about $A$ and another of the same radius about $B$. Any point where the two circles cross is $r$ from $A$ and $r$ from $B$.\n\nLet $d$ be the distance $AB$. Then:\n- if $r > \\frac{d}{2}$ the circles cross at **two** points,\n- if $r = \\frac{d}{2}$ they touch at one point, the midpoint of $AB$,\n- if $r < \\frac{d}{2}$ they do not meet.",
          visual: { kind: "table", headers: ["Radius r", "Circles about A and B (AB = 10 cm)", "Meeting points"], rows: [["4 cm", "Too small", "0"], ["5 cm", "Just touch", "1 (the midpoint)"], ["6 cm", "Overlap", "2"]] },
          keyPoints: ["Equal-radius circles about A and B.", "r > d/2: two points. r = d/2: one. r < d/2: none.", "A point on one arc meets only one distance condition. A crossing point meets both."] },
        { heading: "Equilateral triangles and a rhombus",
          body: "If you choose $r = d$, each crossing point forms an **equilateral triangle** with $A$ and $B$. All three sides are equal and every angle is $60°$.\n\nThe two crossing points together with $A$ and $B$ make a four-sided figure with all sides equal to $d$. Its angles are $60°$ and $120°$. It is not a square.",
          example: { problem: "Two equilateral triangles share a side of 7 cm. Find the perimeter of the four-sided outer shape.", steps: ["The outer shape has 4 sides, each equal to 7 cm.", "4 × 7 = 28."], answer: "28 cm" },
          keyPoints: ["With r = d the triangle is equilateral.", "Each angle of an equilateral triangle is 60°.", "Two such triangles on one side make a rhombus."] },
        { heading: "The midpoint line",
          body: "A point that is equally far from $A$ and $B$ lies on the **perpendicular bisector** of $AB$. The midpoint of $AB$ is on it. If you join the two crossing points of the equal circles, you draw this line. It cuts $AB$ at its midpoint at a right angle.",
          keyPoints: ["Join the two crossing points.", "The line cuts AB in half at 90°.", "Every point on it is equally far from A and B."] }
      ],
      questions: [
        numeric(t3, 1, 1, "Points A and B are 10 cm apart. Circles of equal radius are drawn about A and B. What is the smallest radius (in cm) for which the circles meet?", "5", ["They first touch at the midpoint.", "Half of AB."], [["The circles just touch when r = AB ÷ 2."], ["10 ÷ 2 = 5 cm. Answer: 5.", "10 \\div 2 = 5"]]),
        choice(t3, 2, 2, "A and B are 10 cm apart. Circles of radius 4 cm are drawn about each. How many points do they share?", ["0", "1", "2", "Infinitely many"], 0, ["Compare 4 with half of 10.", "Is the radius big enough to reach the middle?"], [["Half of AB is 5 cm and 4 is less than 5, so the circles do not reach each other."], ["They share 0 points. Answer: 0.", "0"]]),
        choice(t3, 3, 2, "A and B are 6 cm apart. Circles of radius 5 cm are drawn about each. How many points do they share?", ["0", "1", "2", "3"], 2, ["Half of 6 is 3.", "Is 5 more than 3?"], [["5 is greater than half of 6, which is 3."], ["So the circles cross at 2 points. Answer: 2.", "2"]]),
        numeric(t3, 4, 1, "Circles of radius equal to AB are drawn about A and B. A crossing point C is joined to A and B. What is each angle of triangle ABC (in degrees)?", "60", ["AC = BC = AB, so the triangle is equilateral.", "Angles of an equilateral triangle are equal."], [["All three sides equal AB, so the triangle is equilateral."], ["The three angles are equal and add to 180°, so each is 180° ÷ 3 = 60°. Answer: 60.", "180 \\div 3 = 60"]]),
        choice(t3, 5, 2, "Which statement is true about a point P where the two equal circles about A and B cross?", ["P is the same distance from A and from B", "P is nearer to A", "P is on line AB", "P is the centre of both"], 0, ["Both circles have the same radius.", "P lies on both."], [["P is on the circle about A, so PA = r. P is on the circle about B, so PB = r."], ["So P is the same distance from A and from B. Answer: P is the same distance from A and from B.", "P is the same distance from A and from B"]]),
        numeric(t3, 6, 3, "Two equilateral triangles share a side of 7 cm. The outer four-sided figure has all sides 7 cm. Find its perimeter (in cm).", "28", ["Count the outside sides.", "There are 4 of them."], [["The shared side is inside. Four sides of 7 cm are on the outside."], ["4 × 7 = 28 cm. Answer: 28.", "4 \\times 7 = 28"]]),
        numeric(t3, 7, 3, "Two equilateral triangles share a side. What is the larger angle of the four-sided figure they form (in degrees)?", "120", ["The larger angle is made from two triangle corners.", "Each triangle corner is 60°."], [["Two 60° corners sit side by side at the ends of the shared side."], ["60° + 60° = 120°. Answer: 120.", "60 + 60 = 120"]]),
        choice(t3, 8, 3, "The midpoint of AB is the same distance from A and from B. What does the line through the two crossing points of the equal circles do?", ["It is parallel to AB", "It cuts AB in half at a right angle", "It is the same as AB", "It misses the midpoint"], 1, ["Think of folding so A lands on B.", "The line passes through the midpoint."], [["The crossing points are equally far from A and B and the midpoint is too, so all lie on one line."], ["That line cuts AB in half at 90°. Answer: It cuts AB in half at a right angle.", "It cuts AB in half at a right angle"]])
      ],
      cards: [
        { front: "Where do equal-radius circles about A and B cross?", back: "At points equally far from A and from B." },
        { front: "A and B are $d$ apart. Circles of radius $r$. How many crossing points?", back: "$r > \\frac{d}{2}$: two. $r = \\frac{d}{2}$: one (the midpoint). $r < \\frac{d}{2}$: none." },
        { front: "What happens when $r = AB$?", back: "Each crossing point makes an equilateral triangle with A and B. Angles are 60°." },
        { front: "Angles of the four-sided figure from two equilateral triangles on a shared side", back: "60°, 120°, 60°, 120°. All four sides are equal." },
        { front: "What line is drawn by joining the two crossing points?", back: "The perpendicular bisector of AB: it cuts AB in half at 90°." },
        { front: "Does one arc about A find a point equidistant from A and B?", back: "No. One arc fixes only the distance from A. You need the second arc about B." }
      ]
    }
  ]
};
