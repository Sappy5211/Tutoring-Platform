import type { ContentChapter } from "@vidya/contracts";
import { choice, numeric } from "./helpers";

const t1 = "c6-ch6-t1";
const t2 = "c6-ch6-t2";
const t3 = "c6-ch6-t3";

export const ch6: ContentChapter = {
  id: "c6-ch6", number: 6, title: "Perimeter and Area",
  topics: [
    {
      id: t1, title: "Perimeter",
      sections: [
        { heading: "Perimeter is the boundary length",
          body: "The **perimeter** of a closed flat shape is the total length along its boundary. Walk once around the outside and add up every side you pass.\n\nWrite the answer with a **length unit** such as cm or m. Edges that are shared inside a joined shape are not part of the outside boundary, so leave them out.",
          visual: { kind: "area_grid", cols: 3, rows: 2, cells: [[0, 0], [1, 0], [2, 0], [0, 1]], unit: "1 cm" },
          example: { problem: "Each square is 1 cm by 1 cm. Find the perimeter of the shaded shape.", steps: ["Trace the outside edge and count unit lengths: top 3, right side 1, then 2 along the inner notch, 1 down, 1 across the bottom of the lower square, and 2 up the left side... counting every outside edge gives 10.", "Check: 4 squares have 16 edges. Three pairs of neighbouring squares share an edge, and each shared edge is counted twice, so 16 − 3 × 2 = 10."], answer: "10 cm" },
          keyPoints: ["Perimeter is a length, so its unit is cm, m and so on.", "Add each outside side once.", "Do not count edges that are hidden inside the shape."] },
        { heading: "Formulas for common shapes",
          body: "Opposite sides of a rectangle are equal, so a rectangle with length $l$ and width $w$ has $P = 2(l + w)$.\n\nA square with side $s$ has $P = 4s$. A triangle with sides $a$, $b$, $c$ has $P = a + b + c$. A shape with $n$ equal sides of length $s$ has $P = n \\times s$.\n\nFor a real triangle, the two shorter sides together must be longer than the longest side. Use that as a quick check.",
          visual: { kind: "table", headers: ["Shape", "Perimeter", "Example"], rows: [["Rectangle $l$ by $w$", "$2(l + w)$", "9 by 4 gives 26 cm"], ["Square, side $s$", "$4s$", "s = 7 gives 28 cm"], ["Triangle", "$a + b + c$", "5 + 6 + 8 = 19 cm"], ["Equal-sided, $n$ sides", "$n \\times s$", "6 sides of 9 gives 54 cm"]] },
          example: { problem: "Find the perimeter of a 9 cm by 4 cm rectangle.", steps: ["Add length and width: 9 + 4 = 13.", "Double it: 2 × 13 = 26."], answer: "26 cm" },
          keyPoints: ["Rectangle: $2(l + w)$. Square: $4s$.", "Equal sides: perimeter = number of sides × side length.", "Check a triangle: the two short sides must beat the long side."] },
        { heading: "Finding a missing side",
          body: "Work backwards from the perimeter. For a rectangle, **half the perimeter** is $l + w$, so subtract the side you know.\n\nFor a shape with equal sides, divide the perimeter by the number of sides. Going round a path $k$ times covers $k$ times the perimeter. When a price is per metre, change the length to metres before you multiply.",
          example: { problem: "A rectangle has perimeter 34 m and length 11 m. Find its width.", steps: ["Half the perimeter is 34 ÷ 2 = 17 m. This is length + width.", "Width = 17 − 11 = 6 m."], answer: "6 m" },
          keyPoints: ["Half the perimeter of a rectangle is $l + w$.", "Equal sides: side = perimeter ÷ number of sides.", "Convert to the unit of the price before multiplying."] }
      ],
      questions: [
        numeric(t1, 1, 1, "Find the perimeter of a rectangle 9 cm long and 4 cm wide (in cm).", "26", ["Use P = 2 × (length + width).", "Add 9 and 4 first."], [["Add the length and width: 9 + 4 = 13."], ["Double it: 2 × 13 = 26 cm. Answer: 26.", "2 \\times 13 = 26"]]),
        numeric(t1, 2, 1, "A square garden has side 7 m. What is its perimeter (in m)?", "28", ["A square has 4 equal sides.", "Multiply the side by 4."], [["All four sides are 7 m."], ["4 × 7 = 28 m. Answer: 28.", "4 \\times 7 = 28"]]),
        numeric(t1, 3, 1, "A triangle has sides 5 cm, 6 cm and 8 cm. Find its perimeter (in cm).", "19", ["Add all three sides once.", "5 + 6 first."], [["Add the sides: 5 + 6 = 11."], ["11 + 8 = 19 cm. Answer: 19.", "5 + 6 + 8 = 19"]]),
        numeric(t1, 4, 2, "Each square on the grid is 1 cm by 1 cm. Find the perimeter of the shaded shape (in cm).", "10", ["Count only the outside edges.", "4 squares have 16 edges. Take away 2 for each shared edge."], [["There are 4 squares, so 4 × 4 = 16 unit edges before joining."], ["Three shared edges are each counted twice, so subtract 3 × 2 = 6.", "16 - 6 = 10"], ["The perimeter is 10 cm. Answer: 10."]], { visual: { kind: "area_grid", cols: 3, rows: 2, cells: [[0, 0], [1, 0], [2, 0], [0, 1]], unit: "1 cm" } }),
        numeric(t1, 5, 2, "A regular hexagon has perimeter 54 cm. How long is each side (in cm)?", "9", ["A regular hexagon has 6 equal sides.", "Divide the perimeter by 6."], [["Six equal sides share the perimeter."], ["54 ÷ 6 = 9 cm. Answer: 9.", "54 \\div 6 = 9"]]),
        numeric(t1, 6, 2, "A rectangle has perimeter 34 m and length 11 m. Find its width (in m).", "6", ["Half the perimeter is length + width.", "Subtract 11 from half the perimeter."], [["Half the perimeter: 34 ÷ 2 = 17 m, which is length + width."], ["Width = 17 − 11 = 6 m. Answer: 6.", "17 - 11 = 6"]]),
        numeric(t1, 7, 2, "A square park has perimeter 60 m. How long is one side (in m)?", "15", ["The four sides are equal.", "Divide by 4."], [["A square has 4 equal sides."], ["60 ÷ 4 = 15 m. Answer: 15.", "60 \\div 4 = 15"]]),
        numeric(t1, 8, 2, "Asha walks 3 times round the edge of a rectangular field 20 m by 15 m. How far does she walk (in m)?", "210", ["Find one lap first: the perimeter.", "Multiply one lap by 3."], [["One lap is the perimeter: 2 × (20 + 15) = 2 × 35 = 70 m."], ["Three laps: 3 × 70 = 210 m. Answer: 210.", "3 \\times 70 = 210"]]),
        choice(t1, 9, 3, "Which three lengths can be the sides of a triangle?", ["3 cm, 4 cm, 8 cm", "5 cm, 6 cm, 10 cm", "2 cm, 3 cm, 6 cm", "1 cm, 2 cm, 4 cm"], 1, ["Add the two shorter lengths in each set.", "The sum must be greater than the longest length."], [["3 + 4 = 7 is less than 8. 2 + 3 = 5 is less than 6. 1 + 2 = 3 is less than 4. These cannot close up."], ["5 + 6 = 11 is greater than 10, so these can form a triangle. Answer: 5 cm, 6 cm, 10 cm.", "5 cm, 6 cm, 10 cm"]]),
        numeric(t1, 10, 3, "Ribbon is put round a rectangular frame 60 cm by 40 cm. Ribbon costs 50 rupees per metre. How many rupees does the ribbon cost?", "100", ["Find the perimeter in cm, then change to metres.", "100 cm = 1 m."], [["Perimeter: 2 × (60 + 40) = 200 cm = 2 m."], ["Cost: 2 × 50 = 100 rupees. Answer: 100.", "2 \\times 50 = 100"]])
      ],
      cards: [
        { front: "What is perimeter?", back: "The total length of the boundary of a closed shape. Measured in cm, m and other length units." },
        { front: "Perimeter of a rectangle, length $l$ and width $w$", back: "$P = 2(l + w)$" },
        { front: "Perimeter of a square with side $s$", back: "$P = 4s$" },
        { front: "A rectangle has perimeter 34 m and length 11 m. How do you find the width?", back: "Half the perimeter is 17 m. Width = 17 − 11 = 6 m." },
        { front: "Two shapes are joined along an edge. Is that edge in the perimeter?", back: "No. Shared inside edges are left out of the outside boundary." },
        { front: "How do you check three lengths can make a triangle?", back: "The two shorter lengths added together must be greater than the longest." }
      ]
    },
    {
      id: t2, title: "Area",
      sections: [
        { heading: "Area covers a surface",
          body: "**Area** tells how much flat surface a shape covers. We count how many equal squares fit without gaps or overlaps. A square with side 1 cm has area 1 cm², read as one square centimetre.\n\nAreas of pieces that only touch along edges add up to the total area.",
          visual: { kind: "area_grid", cols: 5, rows: 3, cells: [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [0, 1], [1, 1], [2, 1], [0, 2], [1, 2]], unit: "1 cm²" },
          example: { problem: "Each square is 1 cm². Find the area of the shaded shape.", steps: ["Count the shaded squares row by row: 5 + 3 + 2.", "5 + 3 + 2 = 10."], answer: "10 cm²" },
          keyPoints: ["Area counts square units: cm², m².", "Count whole squares with no gaps or overlaps.", "Perimeter is a length. Area is a surface. Their units differ."] },
        { heading: "Rectangle and square",
          body: "A rectangle with $l$ rows of $w$ squares covers $A = l \\times w$. A square with side $s$ covers $A = s \\times s = s^2$.\n\nUse the **same unit** for both sides. Then the area is in that unit squared. If you know the area and one side, divide to find the other side.\n\nEqual perimeter does not mean equal area. A 1 by 7 rectangle and a 3 by 5 rectangle both have perimeter 16, but their areas are 7 and 15.",
          visual: { kind: "table", headers: ["Rectangle", "Perimeter", "Area"], rows: [["1 by 7", "16", "7"], ["3 by 5", "16", "15"], ["2 by 6", "16", "12"], ["4 by 4", "16", "16"]] },
          example: { problem: "A rectangle has area 72 cm² and width 8 cm. Find its length.", steps: ["Area = length × width, so length = area ÷ width.", "72 ÷ 8 = 9."], answer: "9 cm" },
          keyPoints: ["Rectangle: $A = l \\times w$. Square: $A = s^2$.", "Length = area ÷ width.", "Same perimeter can give different areas."] },
        { heading: "Changing square units",
          body: "Since 1 m = 100 cm, a square 1 m by 1 m is also 100 cm by 100 cm. Its area is 100 × 100 = 10,000 cm². So $1 \\text{ m}^2 = 10{,}000 \\text{ cm}^2$.\n\nDo not multiply by 100 for areas. Change both lengths first, or multiply by 10,000.",
          example: { problem: "Change 3 m² to cm².", steps: ["1 m² = 10,000 cm².", "3 × 10,000 = 30,000."], answer: "30,000 cm²" },
          keyPoints: ["1 m² = 10,000 cm².", "Convert both lengths, not just one.", "Area units are squared."] },
        { heading: "Estimating an uneven region",
          body: "For a curved boundary on a grid, count the full squares. For part squares, count a square as 1 if more than half is covered, as 0 if less than half, and as half if exactly half.\n\nThe answer is only an **estimate**. Full squares give a lower bound. Counting every part square gives an upper bound.",
          example: { problem: "A shape covers 9 full squares and 6 part squares. Estimate its area.", steps: ["Treat the part squares as about half each: 6 × ½ = 3.", "9 + 3 = 12."], answer: "About 12 square units (between 9 and 15)" },
          keyPoints: ["Full squares: lower bound.", "Full plus all part squares: upper bound.", "Say 'about' for an estimate."] }
      ],
      questions: [
        numeric(t2, 1, 1, "Find the area of a rectangle 7 cm by 3 cm (in cm²).", "21", ["Area of a rectangle = length × width.", "7 × 3."], [["Multiply length by width."], ["7 × 3 = 21 cm². Answer: 21.", "7 \\times 3 = 21"]]),
        numeric(t2, 2, 1, "A square tile has side 9 cm. Find its area (in cm²).", "81", ["Area of a square = side × side.", "9 × 9."], [["Multiply the side by itself."], ["9 × 9 = 81 cm². Answer: 81.", "9 \\times 9 = 81"]]),
        numeric(t2, 3, 1, "Each square is 1 cm². Find the area of the shaded shape (in cm²).", "10", ["Count the shaded squares row by row.", "Rows have 5, 3 and 2 squares."], [["Row 1 has 5 squares, row 2 has 3 and row 3 has 2."], ["5 + 3 + 2 = 10 cm². Answer: 10.", "5 + 3 + 2 = 10"]], { visual: { kind: "area_grid", cols: 5, rows: 3, cells: [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [0, 1], [1, 1], [2, 1], [0, 2], [1, 2]], unit: "1 cm²" } }),
        numeric(t2, 4, 2, "A rectangle has area 72 cm² and width 8 cm. Find its length (in cm).", "9", ["Area = length × width.", "Divide the area by the width."], [["Length = area ÷ width."], ["72 ÷ 8 = 9 cm. Answer: 9.", "72 \\div 8 = 9"]]),
        numeric(t2, 5, 2, "How many square centimetres are there in 1 square metre?", "10000", ["1 m = 100 cm.", "A 1 m square is 100 cm by 100 cm."], [["A square of side 1 m has side 100 cm."], ["Area = 100 × 100 = 10000 cm². Answer: 10000.", "100 \\times 100 = 10000"]]),
        choice(t2, 6, 2, "A 1 by 7 rectangle and a 3 by 5 rectangle both have perimeter 16. Which has the greater area?", ["1 by 7", "3 by 5", "They have the same area", "Cannot tell"], 1, ["Work out both areas.", "1 × 7 and 3 × 5."], [["1 × 7 = 7 and 3 × 5 = 15."], ["15 is greater than 7, so the 3 by 5 rectangle has the greater area. Answer: 3 by 5.", "3 by 5"]]),
        numeric(t2, 7, 2, "A shape covers 9 full squares and 6 part squares. Treating the part squares as half each, estimate its area (in square units).", "12", ["Six half squares make how many squares?", "Add that to the 9 full squares."], [["6 part squares at half each: 6 × ½ = 3."], ["9 + 3 = 12 square units. Answer: 12.", "9 + 3 = 12"]]),
        numeric(t2, 8, 3, "A floor 6 m by 4 m is covered with square tiles of side 50 cm. How many tiles are needed?", "96", ["Change metres to centimetres first.", "Count tiles along each side, then multiply."], [["6 m = 600 cm and 4 m = 400 cm."], ["Along 600 cm: 600 ÷ 50 = 12 tiles. Along 400 cm: 400 ÷ 50 = 8 tiles."], ["12 × 8 = 96 tiles. Answer: 96.", "12 \\times 8 = 96"]]),
        choice(t2, 9, 3, "Change 3 m² into cm².", ["3 × 100 = 300 cm²", "3 × 10,000 = 30,000 cm²", "3 × 1,000 = 3,000 cm²", "3 cm²"], 1, ["How many cm² are in 1 m²?", "It is 100 × 100."], [["1 m² = 100 cm × 100 cm = 10,000 cm²."], ["So 3 m² = 3 × 10,000 = 30,000 cm². Answer: 3 × 10,000 = 30,000 cm².", "3 × 10,000 = 30,000 cm²"]])
      ],
      cards: [
        { front: "What is area?", back: "How much flat surface a shape covers, counted in square units such as cm² or m²." },
        { front: "Area of a rectangle", back: "$A = l \\times w$, with both sides in the same unit." },
        { front: "Area of a square with side $s$", back: "$A = s \\times s = s^2$" },
        { front: "How many cm² in 1 m²?", back: "10,000 cm². Because 100 cm × 100 cm." },
        { front: "Can two shapes have the same perimeter but different areas?", back: "Yes. 1 by 7 and 3 by 5 both have perimeter 16. Their areas are 7 and 15." },
        { front: "How do you estimate area on a grid with part squares?", back: "Count full squares, count more-than-half as 1, less-than-half as 0, half as ½. Say 'about'." }
      ]
    },
    {
      id: t3, title: "Triangles and composite shapes",
      sections: [
        { heading: "Area of a triangle",
          body: "A diagonal cuts a rectangle into two matching triangles. Each triangle is **half** the rectangle.\n\nFor any triangle, pick a **base** $b$. The **height** $h$ is the straight perpendicular distance from the opposite corner to the base line. Then $A = \\frac{b \\times h}{2}$.\n\nA sloping side is not the height unless it is perpendicular to the base.",
          visual: { kind: "table", headers: ["Triangle", "Base", "Height", "Area"], rows: [["A", "11 cm", "6 cm", "33 cm²"], ["B", "8 cm", "5 cm", "20 cm²"], ["C", "10 cm", "12 cm", "60 cm²"]] },
          example: { problem: "A triangle has base 11 cm and height 6 cm. Find its area.", steps: ["Multiply base by height: 11 × 6 = 66.", "Halve it: 66 ÷ 2 = 33."], answer: "33 cm²" },
          keyPoints: ["Triangle area = base × height ÷ 2.", "Height is perpendicular to the base.", "A sloping side is not the height."] },
        { heading: "Splitting and subtracting",
          body: "To find the area of an odd shape, **split** it into rectangles and triangles that do not overlap, find each area and add. Or find the area of a bigger rectangle and **subtract** the missing parts.\n\nMoving pieces around without overlap or loss keeps the area the same. Different ways of splitting must give the same answer.",
          example: { problem: "An L-shaped floor is a 9 m by 6 m rectangle with a 2 m by 4 m corner removed. Find its area.", steps: ["Whole rectangle: 9 × 6 = 54 m².", "Removed corner: 2 × 4 = 8 m².", "54 − 8 = 46."], answer: "46 m²" },
          keyPoints: ["Add pieces or subtract the missing part.", "Pieces must not overlap or leave gaps.", "Two different splits give the same area."] },
        { heading: "Joined unit squares",
          body: "Four unit squares in a row have perimeter 10, while a 2 by 2 block of the same four squares has perimeter 8. Both cover 4 square units.\n\nFor $N$ unit squares joined along full edges with no holes, $P = 4N - 2E$, where $E$ is the number of shared edges. Each shared edge hides two unit lengths.",
          visual: { kind: "area_grid", cols: 4, rows: 1, cells: [[0, 0], [1, 0], [2, 0], [3, 0]], unit: "1 unit" },
          example: { problem: "Five unit squares are in a row. Find the perimeter.", steps: ["N = 5, so 4N = 20.", "There are 4 shared edges, so subtract 2 × 4 = 8.", "20 − 8 = 12."], answer: "12 units" },
          keyPoints: ["Same area can give different perimeters.", "$P = 4N - 2E$ for joined unit squares.", "Each shared edge removes 2 from the total."] }
      ],
      questions: [
        numeric(t3, 1, 1, "A triangle has base 11 cm and height 6 cm. Find its area (in cm²).", "33", ["Area = base × height ÷ 2.", "11 × 6 = 66."], [["Multiply: 11 × 6 = 66."], ["Halve: 66 ÷ 2 = 33 cm². Answer: 33.", "66 \\div 2 = 33"]]),
        numeric(t3, 2, 1, "A right triangle has the two sides at the right angle of 8 cm and 5 cm. Find its area (in cm²).", "20", ["The sides at the right angle work as base and height.", "8 × 5 ÷ 2."], [["Use the two short sides as base and height: 8 × 5 = 40."], ["Halve: 40 ÷ 2 = 20 cm². Answer: 20.", "40 \\div 2 = 20"]]),
        numeric(t3, 3, 2, "A 10 cm by 6 cm rectangle is cut along a diagonal. Find the area of one triangle (in cm²).", "30", ["The two triangles are equal.", "Find the rectangle area, then halve it."], [["Rectangle area: 10 × 6 = 60 cm²."], ["One triangle is half: 60 ÷ 2 = 30 cm². Answer: 30.", "60 \\div 2 = 30"]]),
        numeric(t3, 4, 2, "A triangle has area 24 cm² and base 8 cm. Find its height (in cm).", "6", ["Base × height = 2 × area.", "Divide 48 by 8."], [["Base × height = 2 × 24 = 48."], ["Height = 48 ÷ 8 = 6 cm. Answer: 6.", "48 \\div 8 = 6"]]),
        numeric(t3, 5, 2, "An L-shaped floor is a 9 m by 6 m rectangle with a 2 m by 4 m corner removed. Find its area (in m²).", "46", ["Find the whole rectangle first.", "Subtract the removed corner."], [["Whole rectangle: 9 × 6 = 54 m². Removed corner: 2 × 4 = 8 m²."], ["54 − 8 = 46 m². Answer: 46.", "54 - 8 = 46"]]),
        numeric(t3, 6, 3, "A triangle has base 10 cm, a sloping side of 13 cm and a perpendicular height of 12 cm. Find its area (in cm²).", "60", ["Is the sloping side the height?", "Use base 10 and height 12."], [["The sloping side is not perpendicular to the base, so it is not the height."], ["Area = 10 × 12 ÷ 2 = 60 cm². Answer: 60.", "10 \\times 12 \\div 2 = 60"]]),
        numeric(t3, 7, 3, "A shape is a rectangle 12 cm by 5 cm with a triangle on top. The triangle has base 12 cm and height 4 cm. Find the total area (in cm²).", "84", ["Find the rectangle and the triangle separately.", "Add them."], [["Rectangle: 12 × 5 = 60 cm². Triangle: 12 × 4 ÷ 2 = 24 cm²."], ["60 + 24 = 84 cm². Answer: 84.", "60 + 24 = 84"]]),
        numeric(t3, 8, 3, "Five unit squares are joined in a row. Find the perimeter (in units).", "12", ["Use P = 4N − 2E.", "N = 5 and 4 edges are shared."], [["N = 5, so 4N = 20. There are 4 shared edges, so 2E = 8."], ["20 − 8 = 12 units. Answer: 12.", "20 - 8 = 12"]]),
        choice(t3, 9, 2, "Two different ways of splitting the same shape give different areas. What does this tell you?", ["Both are fine", "There is an error: valid splits must agree", "The shape has two areas", "Area depends on the split"], 1, ["Does cutting change how much surface the shape covers?", "Check each piece."], [["The shape covers the same surface however you cut it."], ["So at least one split has an error. Answer: There is an error: valid splits must agree.", "There is an error: valid splits must agree"]])
      ],
      cards: [
        { front: "Area of a triangle", back: "$A = \\frac{b \\times h}{2}$, where $h$ is perpendicular to the base $b$." },
        { front: "Is a sloping side of a triangle its height?", back: "Not unless it is perpendicular to the base." },
        { front: "A diagonal cuts a rectangle in two. What is the area of each part?", back: "Half the rectangle area." },
        { front: "Two ways to find the area of an L-shape", back: "Split it into rectangles and add, or take a big rectangle and subtract the missing corner." },
        { front: "Perimeter of $N$ joined unit squares with $E$ shared edges", back: "$P = 4N - 2E$" },
        { front: "A triangle has area 24 cm² and base 8 cm. Height?", back: "Base × height = 48, so height = 6 cm." }
      ]
    }
  ]
};
