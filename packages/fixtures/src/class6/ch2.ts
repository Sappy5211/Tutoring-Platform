import type { ContentChapter } from "@vidya/contracts";
import { choice, numeric, onLine } from "./helpers";

const t1 = "c6-ch2-t1";
const t2 = "c6-ch2-t2";
const t3 = "c6-ch2-t3";

export const ch2: ContentChapter = {
  id: "c6-ch2", number: 2, title: "Lines and Angles",
  topics: [
    {
      id: t1, title: "Points, segments, lines and rays",
      sections: [
        { heading: "Points and segments",
          body: "A **point** shows a position. We name it with a capital letter, like A. The dot you draw has size, but the mathematical point only tells you *where*.\n\nA **line segment** joins two endpoints along the shortest path. It has a length you can measure. Segment AB and segment BA are the same segment.",
          keyPoints: ["A point has position only.", "A segment has two endpoints and a measurable length.", "AB and BA name the same segment."] },
        { heading: "Lines",
          body: "A **line** goes on forever in both directions. You can name it using any two points on it, or with a small letter. Through one point there are infinitely many lines. Through two different points there is exactly one line.\n\nA drawing of a line is just a piece of it with arrowheads to show it continues.",
          keyPoints: ["Two different points fix exactly one line.", "A line has no endpoints and no length."] },
        { heading: "Rays",
          body: "A **ray** has one endpoint and goes on forever in one direction. In ray AB the endpoint is A, and B tells the direction. Ray BA is a different ray because it starts at B.\n\nIf B and C lie on the same side of A on a line, ray AB and ray AC are the same ray.",
          example: { problem: "Points A, B, C lie on a line in that order. Is ray AB the same as ray AC? Is ray BA the same as ray BC?", steps: ["B and C are on the same side of A, so rays AB and AC start at A and go the same way: same ray.", "Ray BA starts at B and goes towards A. Ray BC starts at B and goes towards C. These point opposite ways."], answer: "Ray AB and ray AC are the same. Ray BA and ray BC are different." } },
        { heading: "Segment, line or ray?",
          body: "Compare the three by counting endpoints and asking if you can measure length.",
          visual: { kind: "table", headers: ["Figure", "Endpoints", "Measurable length?", "Named by"], rows: [["Segment", "2", "Yes", "AB (same as BA)"], ["Ray", "1", "No", "AB (start A, through B)"], ["Line", "0", "No", "Any two points on it"]] } }
      ],
      questions: [
        choice(t1, 1, 1, "How many endpoints does a ray have?", ["0", "1", "2", "Infinitely many"], 1, ["It starts somewhere but never stops.", "Think of a torch beam."], [["A ray starts at one point and goes on forever one way."], ["So it has exactly 1 endpoint.", "1"]]),
        choice(t1, 2, 1, "Which of these has a length you can measure?", ["Line", "Ray", "Line segment", "None of them"], 2, ["Which one stops at both ends?", "A figure that goes on forever has no length."], [["A line and a ray go on forever."], ["Only a segment has two endpoints, so it has a measurable length.", "Line segment"]]),
        numeric(t1, 3, 1, "How many different lines pass through two different points?", "1", ["Try drawing a second line through both points.", "Two points fix the line."], [["Place a ruler on the two points."], ["Only one line fits through both.", "1"]]),
        choice(t1, 4, 2, "Are ray AB and ray BA the same ray?", ["Yes, same two letters", "No, they start at different points and go opposite ways", "Yes, both are on one line", "Only if AB = BA"], 1, ["Where does each ray start?", "The first letter is the endpoint."], [["Ray AB starts at A and goes through B. Ray BA starts at B and goes through A."], ["They start at different points and go opposite ways.", "No, they start at different points and go opposite ways"]]),
        numeric(t1, 5, 2, "Points A, B, C lie on a line in that order. AB = 5 cm and BC = 3 cm. What is AC in cm?", "8", ["B lies between A and C.", "Add the two lengths."], [["AC is made of AB followed by BC."], ["5 + 3 = 8", "8"]]),
        choice(t1, 6, 2, "How many lines pass through one single point A?", ["Exactly one", "Exactly two", "Infinitely many", "None"], 2, ["Imagine turning a ruler around A.", "Does it ever stop?"], [["You can turn a line around A to any direction."], ["So there are infinitely many.", "Infinitely many"]]),
        choice(t1, 7, 3, "B and C lie on the same side of A on a line. What can you say about ray AB and ray AC?", ["They are different rays", "They are the same ray", "They are opposite rays", "They are segments"], 1, ["Both start at A.", "Do they go in the same direction?"], [["Both start at A and go the same way."], ["So they are the same ray.", "They are the same ray"]])
      ],
      cards: [
        { front: "Line segment", back: "Two endpoints, shortest path between them, measurable length." },
        { front: "Ray", back: "One endpoint, goes on forever in one direction. Ray AB starts at A." },
        { front: "Line", back: "Goes on forever both ways. Two different points fix exactly one line." },
        { front: "How many lines pass through one point?", back: "Infinitely many." },
        { front: "Are segment AB and segment BA the same?", back: "Yes. Ray AB and ray BA are different." }
      ]
    },
    {
      id: t2, title: "Angles and turns",
      sections: [
        { heading: "Parts and names of an angle",
          body: "An angle is two rays that share an endpoint. The shared endpoint is the **vertex**, and the rays are the **arms**. In ∠PQR the **middle letter Q** is the vertex.\n\nExtending an arm farther from the vertex does not change the angle. The size of an angle is how far one arm turns to reach the other.",
          visual: { kind: "angle", degrees: 60, label: "∠PQR" },
          keyPoints: ["Vertex = shared endpoint = middle letter.", "Longer arms do not make a bigger angle."] },
        { heading: "Comparing angles",
          body: "To compare two angles, put their vertices together and line up one arm. The angle whose other arm is farther round is bigger. You can trace one angle on paper and slide it over the other.\n\nA door opening, hinged strips and clock hands are all models of an arm turning about a point.",
          keyPoints: ["Line up the vertex and one arm, then compare the other arm.", "Size depends on the turn, not on arm length."] },
        { heading: "Quarter, half and full turns",
          body: "A **right angle** is a quarter of a full turn: 90°. A **straight angle** has arms in opposite directions: 180°. A **full turn** is 360°, when the arm returns to where it began.\n\nTwo lines that meet at right angles are **perpendicular**. We write ⟂.",
          visual: { kind: "angle", degrees: 90, label: "Right angle: 90°" },
          example: { problem: "How many degrees is three quarters of a full turn?", steps: ["A quarter turn is 360° ÷ 4 = 90°.", "Three quarter turns: 3 × 90° = 270°."], answer: "270°" } },
        { heading: "Turns on a clock",
          body: "A clock face is a full turn of 360° split into 12 equal gaps. Each gap between hour marks is 360° ÷ 12 = 30°. When the minute hand moves from 12 to 4, it turns 4 gaps: 4 × 30° = 120°.",
          keyPoints: ["Hour mark to next hour mark = 30°.", "A real hour hand slides between the marks."] }
      ],
      questions: [
        numeric(t2, 1, 1, "How many degrees are in a full turn?", "360", ["It is the turn where the arm comes back to start.", "Four right angles make a full turn."], [["A full turn is four right angles."], ["4 × 90° = 360°", "360"]]),
        numeric(t2, 2, 1, "How many right angles make a straight angle?", "2", ["A straight angle is 180°.", "A right angle is 90°."], [["Divide 180° by 90°."], ["180 ÷ 90 = 2", "2"]]),
        choice(t2, 3, 1, "In ∠PQR, which letter names the vertex?", ["P", "Q", "R", "All of them"], 1, ["The vertex is the shared endpoint.", "It is the middle letter."], [["The middle letter names the vertex."], ["Q is the vertex.", "Q"]]),
        numeric(t2, 4, 2, "How many degrees is three quarters of a full turn?", "270", ["A quarter turn is 90°.", "Multiply by 3."], [["One quarter turn: 360 ÷ 4 = 90°."], ["3 × 90° = 270°", "270"]]),
        choice(t2, 5, 2, "Angle X has arms 3 cm long. Angle Y has the same opening but arms 8 cm long. Which statement is true?", ["Y is bigger", "X is bigger", "They are equal", "You cannot compare them"], 2, ["Size means how far the arm turns.", "Arm length is only how much of the ray you drew."], [["The opening is the same, so the turn is the same."], ["Arm length does not change angle size. They are equal.", "They are equal"]]),
        numeric(t2, 6, 2, "A minute hand moves from 12 to 4 on a clock. How many degrees does it turn?", "120", ["Each hour gap on a clock is 30°.", "Count the gaps from 12 to 4."], [["Each hour gap is 360° ÷ 12 = 30°."], ["4 gaps: 4 × 30° = 120°.", "120"]]),
        numeric(t2, 7, 3, "An arm turns a half turn and then a quarter turn in the same direction. How many degrees in all?", "270", ["Half turn = 180°.", "Quarter turn = 90°."], [["Half turn 180° and quarter turn 90°."], ["180° + 90° = 270°", "270"]]),
        choice(t2, 8, 2, "Two perpendicular lines meet at what angle?", ["45°", "90°", "180°", "360°"], 1, ["Perpendicular means at right angles.", "A right angle is a quarter turn."], [["Perpendicular lines make right angles."], ["A right angle measures 90°.", "90°"]])
      ],
      cards: [
        { front: "Vertex and arms", back: "The vertex is the shared endpoint of two rays. The rays are the arms." },
        { front: "In ∠PQR, which letter is the vertex?", back: "Q, the middle letter." },
        { front: "Right, straight and full angles", back: "Right 90°, straight 180°, full turn 360°." },
        { front: "What does ⟂ mean?", back: "Perpendicular: the lines meet at a right angle (90°)." },
        { front: "Degrees between two hour marks on a clock", back: "30° (360° ÷ 12)." },
        { front: "Does a longer arm make a bigger angle?", back: "No. Size is the amount of turn." }
      ]
    },
    {
      id: t3, title: "Measuring and classifying angles",
      sections: [
        { heading: "Degrees and the protractor",
          body: "One **degree** is 1/360 of a full turn. A semicircular protractor has two scales, both from 0° to 180°, running in opposite directions.\n\nPut the centre on the vertex and one arm on the 0° line. Read the scale that starts from 0° on that arm. If neither arm is on 0°, read both marks on the same scale and subtract.",
          visual: { kind: "number_line", min: 0, max: 180, step: 10, marks: [{ at: 26, label: "26°" }, { at: 68, label: "68°" }], highlight: [26, 68] },
          example: { problem: "An angle's arms read 26° and 68° on the same scale. What is the angle?", steps: ["Both readings are on the same scale.", "Subtract: 68° − 26° = 42°."], answer: "42°" },
          keyPoints: ["Start reading from the 0° that lies on an arm.", "Estimate first: is it smaller or larger than a right angle?"] },
        { heading: "Adding and splitting angles",
          body: "Two angles next to each other, turning the same way, add up. Together they fill a right angle if they total 90°, and a straight angle if they total 180°.\n\nIf a 71° angle sits inside a straight angle, the rest is 180° − 71° = 109°.",
          example: { problem: "Two angles fill a right angle. One is 35°. What is the other?", steps: ["Together they make 90°.", "90° − 35° = 55°."], answer: "55°" } },
        { heading: "Types of angle",
          body: "Name an angle by its size. Compare with 90° and 180°. The same two arms can mark a small opening or the large way round, so look at the marked turn.",
          visual: { kind: "table", headers: ["Type", "Size"], rows: [["Acute", "more than 0° and less than 90°"], ["Right", "exactly 90°"], ["Obtuse", "more than 90° and less than 180°"], ["Straight", "exactly 180°"], ["Reflex", "more than 180° and less than 360°"]] } },
        { heading: "Drawing an angle",
          body: "Draw a base ray. Centre the protractor on its endpoint and line up the base. Mark the wanted reading on the correct scale and join the endpoint to the mark.\n\nFor a turn of 250° the other side is smaller: 360° − 250° = 110°.",
          visual: { kind: "angle", degrees: 110, label: "110° (the rest of 250°)" } }
      ],
      questions: [
        choice(t3, 1, 1, "What type of angle is 65°?", ["Acute", "Right", "Obtuse", "Reflex"], 0, ["Compare with 90°.", "Smaller than a right angle."], [["65° is less than 90°."], ["An angle between 0° and 90° is acute.", "Acute"]]),
        choice(t3, 2, 1, "What type of angle is 130°?", ["Acute", "Right", "Obtuse", "Reflex"], 2, ["Compare with 90° and 180°.", "Between a right angle and a straight angle."], [["130° is more than 90° and less than 180°."], ["That is obtuse.", "Obtuse"]]),
        choice(t3, 3, 1, "What type of angle is 250°?", ["Obtuse", "Straight", "Reflex", "Acute"], 2, ["It is bigger than a straight angle.", "Is it also less than a full turn?"], [["250° is more than 180° and less than 360°."], ["That is reflex.", "Reflex"]]),
        numeric(t3, 4, 2, "The two arms of an angle read 26° and 68° on the same protractor scale (see the number line). What is the angle in degrees?", "42", ["Neither arm is on 0°.", "Subtract the smaller reading from the larger."], [["Both readings are on the same scale, so subtract."], ["68° − 26° = 42°", "42"]], { visual: { kind: "number_line", min: 0, max: 180, step: 10, marks: [{ at: 26, label: "26°" }, { at: 68, label: "68°" }], highlight: [26, 68] } }),
        numeric(t3, 5, 2, "A 71° angle sits inside a straight angle. What is the remaining angle in degrees?", "109", ["A straight angle is 180°.", "Subtract 71°."], [["The two parts total 180°."], ["180° − 71° = 109°", "109"]]),
        numeric(t3, 6, 1, "Two angles fill a right angle. One is 35°. What is the other in degrees?", "55", ["A right angle is 90°.", "Subtract 35°."], [["The two parts total 90°."], ["90° − 35° = 55°", "55"]]),
        numeric(t3, 7, 2, "An arm turns 250° one way. How many degrees is the smaller turn on the other side?", "110", ["A full turn is 360°.", "Subtract 250°."], [["The two turns together make 360°."], ["360° − 250° = 110°", "110"]]),
        onLine(t3, 8, 2, "Mark where an angle of 75° reads on a protractor scale from 0° to 180°.", { kind: "number_line", min: 0, max: 180, step: 15, marks: [{ at: 90, label: "90°" }] }, 75, 3, ["75° is less than a right angle.", "A right angle is at 90°."], [["Find 90° (a right angle) and go a little before it."], ["Place the point at 75°.", "75"]]),
        choice(t3, 9, 3, "A student measures an angle clearly smaller than a right angle. One protractor scale reads 115° and the other reads 65°. Which is the angle?", ["115°", "65°", "Either", "180°"], 1, ["Estimate first.", "Is the angle smaller than 90°?"], [["The angle is smaller than a right angle, so it must be less than 90°."], ["So the reading is 65°.", "65°"]])
      ],
      cards: [
        { front: "One degree is…", back: "1/360 of a full turn." },
        { front: "Protractor with neither arm on 0°", back: "Read both marks on the same scale and subtract." },
        { front: "Acute, right, obtuse, reflex", back: "Acute: under 90°. Right: 90°. Obtuse: 90°–180°. Reflex: 180°–360°." },
        { front: "Reflex turn of 250°: the other side is…", back: "360° − 250° = 110°." },
        { front: "Two angles that fill a right angle total…", back: "90°." },
        { front: "Two angles that fill a straight angle total…", back: "180°." }
      ]
    }
  ]
};
