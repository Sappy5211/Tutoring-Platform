import type { ContentChapter } from "@vidya/contracts";
import { choice, fullGrid, numeric } from "./helpers";

const t1 = "c6-ch1-t1";
const t2 = "c6-ch1-t2";

export const ch1: ContentChapter = {
  id: "c6-ch1", number: 1, title: "Patterns in Mathematics",
  topics: [
    {
      id: t1, title: "Number sequences",
      sections: [
        { heading: "Patterns, rules and terms",
          body: "A **pattern** is something that repeats or grows in a way you can describe. A **sequence** is a list in a fixed order, and each entry is a **term**.\n\nA rule can say how to get the next term from the one before it (*add 3 each time*). A rule can also depend on the position of the term (*the 5th term*). Always state the starting term and the action that repeats.",
          example: { problem: "Continue 7, 10, 13, 16 and find the 10th term.", steps: ["The terms go up by 3 each time, so the rule is: start at 7, add 3.", "Next terms: 16 + 3 = 19, then 19 + 3 = 22.", "The 10th term is the start plus nine jumps of 3: 7 + 9 × 3 = 7 + 27 = 34."], answer: "The next terms are 19 and 22. The 10th term is 34." },
          keyPoints: ["A sequence is an ordered list; each entry is a term.", "A continuation is only justified once you state the rule.", "One counterexample is enough to show a claim is not always true."] },
        { heading: "Counting, odd and even sequences",
          body: "Counting numbers start at 1 and go up by 1. Positive odd numbers start at 1 and go up by 2. Positive even numbers start at 2 and go up by 2.\n\nA whole number is **even** if it can be put in pairs with none left over. Zero is even. An **odd** number always leaves one unpaired. Whole numbers are 0, 1, 2, 3, and so on.",
          visual: { kind: "table", headers: ["Sequence", "1st", "2nd", "3rd", "4th", "5th", "Rule"], rows: [["Counting", "1", "2", "3", "4", "5", "add 1"], ["Odd", "1", "3", "5", "7", "9", "add 2"], ["Even", "2", "4", "6", "8", "10", "add 2"]] },
          keyPoints: ["Even numbers end in 0, 2, 4, 6 or 8.", "Odd numbers end in 1, 3, 5, 7 or 9.", "Zero is even: pairing 0 objects leaves none over."] },
        { heading: "Doubling and tripling",
          body: "Start at 1 and **double** each time: 1, 2, 4, 8, 16, …. Or **triple** each time: 1, 3, 9, 27, 81, …. These grow much faster than adding the same amount every time, because every step makes two or three copies of the whole previous amount.",
          visual: { kind: "bar_chart", title: "Doubling from 1", categories: ["1st", "2nd", "3rd", "4th", "5th", "6th"], values: [1, 2, 4, 8, 16, 32], yLabel: "Term value" },
          example: { problem: "A sequence starts at 1 and doubles each time. What is the 10th term?", steps: ["Write the terms: 1, 2, 4, 8, 16, 32, 64, 128, 256, 512.", "Count to the 10th place: it is 512."], answer: "512" } },
        { heading: "Virahāṅka numbers",
          body: "Start with 1, 2. Each new term is the **sum of the two terms before it**: 1, 2, 3, 5, 8, 13, 21, …. The name comes from Indian studies of poetry rhythm.\n\nThis is different from adding the same number each time. Here the jump itself keeps getting bigger.",
          example: { problem: "Find the term after 13 and 21 in 1, 2, 3, 5, 8, 13, 21, …", steps: ["Add the last two terms: 13 + 21 = 34."], answer: "34" },
          keyPoints: ["Each term after the first two is the sum of the two before it.", "Say which two starting terms you use (1, 2 here)."] }
      ],
      questions: [
        numeric(t1, 1, 1, "What is the next term of 5, 9, 13, 17, …?", "21", ["Find the difference between neighbouring terms.", "Add that difference to the last term."], [["The terms go up by 4 each time."], ["Add 4 to the last term.", "17 + 4 = 21"]]),
        choice(t1, 2, 1, "Which rule gives 2, 4, 8, 16?", ["Add 2 each time", "Multiply by 2 each time", "Add the two terms before", "Add 4 each time"], 1, ["Check the jump from 2 to 4, then from 4 to 8.", "The jumps are not equal, so it is not a fixed add."], [["The jumps are 2, 4, 8, so they are not equal. It is not a fixed addition."], ["Each term is twice the one before: 2 × 2 = 4, 4 × 2 = 8, 8 × 2 = 16.", "Multiply by 2 each time"]]),
        numeric(t1, 3, 1, "What is the 6th term of the positive odd numbers 1, 3, 5, …?", "11", ["Odd numbers go up by 2.", "List terms until you reach the 6th."], [["List the terms: 1, 3, 5, 7, 9, 11."], ["The 6th term is 11.", "11"]]),
        numeric(t1, 4, 2, "A sequence starts 1, 3, 9, 27 and triples each time. What is the 6th term?", "243", ["Multiply the last term by 3 to get the next.", "27 → 81 → ?"], [["The 5th term is 27 × 3 = 81."], ["The 6th term is 81 × 3 = 243.", "243"]]),
        numeric(t1, 5, 2, "In the sequence 1, 2, 3, 5, 8, 13, … each term is the sum of the two before it. What is the 8th term?", "34", ["Write out the terms one by one.", "7th term = 8 + 13."], [["7th term: 8 + 13 = 21."], ["8th term: 13 + 21 = 34.", "34"]]),
        choice(t1, 6, 2, "Which statement about 0 is correct?", ["0 is even because it can be paired with none left over", "0 is odd", "0 is neither odd nor even", "0 is not a whole number"], 0, ["Think of splitting 0 objects into pairs.", "Are any left over?"], [["With 0 objects there are no pairs to make and nothing is left over."], ["So 0 is even because it can be paired with none left over.", "0 is even because it can be paired with none left over"]]),
        numeric(t1, 7, 2, "A sequence starts 3, 6, 12, 24 and doubles each time. What is the 7th term?", "192", ["Keep doubling: 24 → 48 → …", "Count from the 5th term to the 7th."], [["5th: 24 × 2 = 48. 6th: 48 × 2 = 96."], ["7th: 96 × 2 = 192.", "192"]]),
        choice(t1, 8, 3, "Ravi sees 4, 8, 12 and says the next term must be 16. Which reply is best?", ["Right, the rule has to be add 4", "Not certain: the rule is only known once it is stated", "Wrong, the next term is 20", "Right, because 16 is a square"], 1, ["Could another rule also give 4, 8, 12?", "A rule must be stated before a continuation is justified."], [["Three terms fit more than one rule. For example, a rule can agree at first and then change."], ["So 16 is only justified once the rule is stated.", "Not certain: the rule is only known once it is stated"]])
      ],
      cards: [
        { front: "What is a sequence?", back: "An ordered list of numbers or shapes. Each entry is called a term." },
        { front: "What must you state to justify continuing a pattern?", back: "The rule: the starting term(s) and the action that repeats." },
        { front: "Is 0 odd or even?", back: "Even. It can be paired with none left over." },
        { front: "Rule for the Virahāṅka numbers 1, 2, 3, 5, 8, 13, …", back: "Each term after the first two is the sum of the two terms before it." },
        { front: "Double from 1: first six terms", back: "1, 2, 4, 8, 16, 32" },
        { front: "Triple from 1: first five terms", back: "1, 3, 9, 27, 81" }
      ]
    },
    {
      id: t2, title: "Patterns from pictures",
      sections: [
        { heading: "Triangular numbers",
          body: "Stack rows of dots with lengths 1, 2, 3, … to make a triangle. The total dots form the **triangular numbers**: 1, 3, 6, 10, 15, …. The 6th triangular number is 1 + 2 + 3 + 4 + 5 + 6 = 21.",
          visual: { kind: "table", headers: ["Stage", "Dots added", "Total dots"], rows: [["1", "1", "1"], ["2", "2", "3"], ["3", "3", "6"], ["4", "4", "10"], ["5", "5", "15"]] },
          keyPoints: ["The nth triangular number is the sum of the first n counting numbers.", "Each new stage adds a row one dot longer."] },
        { heading: "Square and cube numbers",
          body: "An n-by-n array of dots has n × n dots. These are the **square numbers**: 1, 4, 9, 16, 25, …. Stack n such layers to make an n-by-n-by-n block. These are the **cube numbers**: 1, 8, 27, 64, 125, ….",
          visual: { kind: "area_grid", cols: 4, rows: 4, cells: fullGrid(4, 4), unit: "dots" },
          example: { problem: "How many dots are in a 5 by 5 square array, and in a 5 by 5 by 5 cube?", steps: ["Square: 5 × 5 = 25.", "Cube: 5 × 5 × 5 = 25 × 5 = 125."], answer: "25 dots and 125 dots" } },
        { heading: "Odd numbers build squares",
          body: "Start with 1 dot. Add an L-shaped layer of 3 dots to get a 2 by 2 square. Add a layer of 5 to get 3 by 3. Each L is the next odd number.\n\nSo 1 + 3 + 5 + 7 = 16, which is 4 × 4. The sum of the first n odd numbers is n × n.",
          visual: { kind: "area_grid", cols: 4, rows: 4, cells: [[3, 0], [3, 1], [3, 2], [3, 3], [0, 3], [1, 3], [2, 3]], unit: "dots in the 4th layer" },
          keyPoints: ["The 4th L-shaped layer has 7 dots (the 4th odd number).", "1 + 3 + 5 + 7 = 16 = 4 × 4."] },
        { heading: "Shapes that grow",
          body: "Join every pair of points once to make a **complete graph**. When you add a new point to n points, you add n new segments. So the segment counts go 0, 1, 3, 6, 10, … and are triangular numbers.\n\nA **regular polygon** has equal sides and equal angles. A triangle has 3 sides, a square 4, and so on up to a decagon with 10.",
          visual: { kind: "table", headers: ["Points", "1", "2", "3", "4", "5"], rows: [["Segments", "0", "1", "3", "6", "10"], ["Added by the new point", "0", "1", "2", "3", "4"]] },
          keyPoints: ["Equal sides alone do not make a polygon regular; the angles must be equal too.", "A polygon has as many vertices as sides."] }
      ],
      questions: [
        numeric(t2, 1, 1, "What is the 6th triangular number?", "21", ["Add the counting numbers from 1.", "1 + 2 + 3 + 4 + 5 + 6"], [["Add the first six counting numbers."], ["1 + 2 + 3 + 4 + 5 + 6 = 21", "21"]]),
        numeric(t2, 2, 1, "How many dots are in a 7 by 7 square array?", "49", ["Rows times columns.", "7 × 7"], [["Multiply the number of rows by the number in each row."], ["7 × 7 = 49", "49"]]),
        numeric(t2, 3, 1, "How many unit cubes make a 4 by 4 by 4 cube?", "64", ["Three equal dimensions are multiplied.", "One layer is a 4 by 4 square; how many layers are stacked?"], [["One layer has 4 × 4 = 16 cubes."], ["4 layers make 16 × 4 = 64.", "64"]]),
        numeric(t2, 4, 2, "Find 1 + 3 + 5 + 7 + 9 + 11.", "36", ["These are the first six odd numbers.", "The sum of the first n odd numbers is n × n."], [["There are six odd numbers, so the sum is 6 × 6."], ["6 × 6 = 36", "36"]]),
        numeric(t2, 5, 2, "Six dots are joined in pairs, each pair once. How many segments are there?", "15", ["Adding a new point to n points adds n segments.", "0 + 1 + 2 + 3 + 4 + 5"], [["Each new point adds as many segments as there are points already: 0 + 1 + 2 + 3 + 4 + 5."], ["The total is 15.", "15"]]),
        choice(t2, 6, 2, "Two triangular arrays of consecutive sizes (like 10 and 15) fit together to make what?", ["A rectangle 1 longer than wide", "A square array", "A cube", "A hexagon"], 1, ["Add the two numbers.", "Is the total a square number?"], [["10 + 15 = 25 and 25 = 5 × 5."], ["Two consecutive triangular arrays fit together into a square array.", "A square array"]]),
        numeric(t2, 7, 3, "How many segments join all pairs among 7 points?", "21", ["The pattern is triangular: 0, 1, 3, 6, 10, 15, …", "Add 6 to the segments for 6 points."], [["For 6 points there are 15 segments."], ["The 7th point adds 6 more: 15 + 6 = 21.", "21"]]),
        numeric(t2, 8, 3, "Centred hexagonal numbers go 1, 7, 19, 37, 61. Ring r adds 6 × r dots. What is the next number?", "91", ["Ring 4 made 61. Which ring comes next?", "Ring r adds 6 × r dots."], [["The rings add 6, 12, 18, 24 to make 7, 19, 37, 61. The next ring adds 6 × 5 = 30."], ["61 + 30 = 91.", "91"]]),
        numeric(t2, 9, 2, "A 4 by 4 square of dots grows from a 3 by 3 one by an L-shaped layer. How many dots are in that L (the shaded cells)?", "7", ["Count the shaded cells.", "It is the 4th odd number."], [["The shaded L has 4 + 3 = 7 cells."], ["7", "7"]], { visual: { kind: "area_grid", cols: 4, rows: 4, cells: [[3, 0], [3, 1], [3, 2], [3, 3], [0, 3], [1, 3], [2, 3]], unit: "dots" } })
      ],
      cards: [
        { front: "First five triangular numbers", back: "1, 3, 6, 10, 15 (the sums of 1, 1+2, 1+2+3, …)." },
        { front: "First five square numbers", back: "1, 4, 9, 16, 25" },
        { front: "First four cube numbers", back: "1, 8, 27, 64" },
        { front: "Sum of the first n odd numbers", back: "n × n. For example 1 + 3 + 5 + 7 = 16 = 4 × 4." },
        { front: "Two consecutive triangular arrays fit together to make…", back: "A square array. For example 10 + 15 = 25." },
        { front: "Complete graph: segments added by a new point", back: "As many as the points already there. Counts: 0, 1, 3, 6, 10, …" }
      ]
    }
  ]
};
