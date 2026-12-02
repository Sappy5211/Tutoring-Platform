import type { ContentChapter, Visual } from "@vidya/contracts";
import { choice, numeric } from "./helpers";

const t1 = "c6-ch4-t1";
const t2 = "c6-ch4-t2";

const books: Visual = { kind: "bar_chart", title: "Books borrowed in one week", categories: ["Mon", "Tue", "Wed", "Thu", "Fri"], values: [12, 8, 20, 16, 24], yLabel: "Number of books", scaleNote: "1 division = 4 books" };
const sports: Visual = { kind: "bar_chart", title: "Favourite sport of Class 6A", categories: ["Cricket", "Football", "Kabaddi", "Hockey"], values: [15, 10, 5, 20], yLabel: "Number of votes", scaleNote: "1 division = 5 votes" };
const fruit: Visual = { kind: "table", headers: ["Fruit", "Tally", "Count"], rows: [["Apple", "IIII II", "7"], ["Banana", "IIII", "5"], ["Mango", "IIII III", "8"], ["Orange", "IIII", "4"]] };

export const ch4: ContentChapter = {
  id: "c6-ch4", number: 4, title: "Data Handling and Presentation",
  topics: [
    {
      id: t1, title: "Collecting data: tally marks and pictographs",
      sections: [
        { heading: "Data, categories and frequency",
          body: "**Data** are observations we collect to answer a question. An observation can be a choice (a favourite fruit) or a number (a height). We sort the observations into **categories** and count how many fall in each. That count is the **frequency**.\n\nIf each person gives exactly one answer, the frequencies add up to the number of people asked. A category with no answers has frequency 0. That is different from a missing answer.",
          keyPoints: ["Frequency = how many times a value or category occurs.", "Who you ask matters: asking only the cricket team will not tell you the class's favourite sport."] },
        { heading: "Tally marks and frequency tables",
          body: "For each answer draw one stroke in its row. The fifth stroke crosses the first four, so you can count in fives quickly. Two full groups and 1 stroke make 5 + 5 + 1 = 11.\n\nThen write the number in a frequency table. Add the counts and check the total against the number of answers.",
          visual: fruit,
          example: { problem: "In the table, which fruit is most popular and how many answers are there in all?", steps: ["Read the counts: 7, 5, 8, 4.", "The biggest count is 8, which is Mango.", "Total: 7 + 5 + 8 + 4 = 24."], answer: "Mango is most popular. There are 24 answers." } },
        { heading: "Pictographs and keys",
          body: "A **pictograph** uses repeated symbols. The **key** tells how much one symbol stands for. If one symbol means 8, then two and a half symbols mean 2 × 8 + 4 = 20.\n\nChoose a key that makes the numbers come out exactly and keeps the number of symbols small. A half symbol means half of the key.",
          visual: { kind: "table", headers: ["Day", "Symbols (● = 8 books, ◐ = 4)", "Books"], rows: [["Mon", "● ●", "16"], ["Tue", "● ● ◐", "20"], ["Wed", "● ● ● ●", "32"]] },
          keyPoints: ["Read the key before reading the symbols.", "Value = number of symbols × value of one symbol."] },
        { heading: "Reading a table or pictograph well",
          body: "Compare counts using the same unit. To find how many more, subtract. To find a total, add counts that do not overlap.\n\nA different key changes the picture. Two pictographs with the same number of symbols can show different amounts if their keys differ.",
          keyPoints: ["Always check the key.", "Most and least can have ties: name every tied category."] }
      ],
      questions: [
        numeric(t1, 1, 1, "A tally shows two full groups of five and 3 single strokes. What is the count?", "13", ["Each full group is 5.", "Add the single strokes."], [["Two groups of five: 5 + 5 = 10."], ["10 + 3 = 13", "13"]]),
        numeric(t1, 2, 1, "How many answers are there in all in the table?", "24", ["Add the counts.", "7 + 5 + 8 + 4"], [["Add the four counts."], ["7 + 5 + 8 + 4 = 24", "24"]], { visual: fruit }),
        choice(t1, 3, 1, "Which fruit is the most popular in the table?", ["Apple", "Banana", "Mango", "Orange"], 2, ["Find the biggest count.", "Compare 7, 5, 8, 4."], [["The counts are 7, 5, 8, 4."], ["8 is the biggest, which is Mango.", "Mango"]], { visual: fruit }),
        numeric(t1, 4, 2, "In a pictograph one symbol stands for 8. A row has 2 whole symbols and 1 half symbol. What number does it show?", "20", ["A half symbol is half of 8.", "2 × 8 plus a half."], [["Two whole symbols: 2 × 8 = 16."], ["The half symbol is 4: 16 + 4 = 20.", "20"]]),
        numeric(t1, 5, 2, "A pictograph has the key: one symbol = 10 students. How many symbols are needed to show 35 students?", "3.5", ["35 ÷ 10", "A half symbol is allowed."], [["Divide 35 by the value of one symbol."], ["35 ÷ 10 = 3.5 symbols (3 whole and a half).", "3.5"]]),
        numeric(t1, 6, 2, "In the fruit table, how many more people chose Mango than Orange?", "4", ["Subtract the two counts.", "8 and 4"], [["Mango 8, Orange 4."], ["8 − 4 = 4", "4"]], { visual: fruit }),
        choice(t1, 7, 3, "A survey of the class's favourite sport asks only the cricket team. What is wrong?", ["Nothing is wrong", "The sample is biased: it does not represent the whole class", "The tally marks are too long", "The key is missing"], 1, ["Who was asked?", "Do they speak for everyone?"], [["Cricket team members are likely to pick cricket."], ["So the sample is biased: it does not represent the whole class.", "The sample is biased: it does not represent the whole class"]]),
        numeric(t1, 8, 3, "A pictograph key: one symbol = 6 books. Rahul's row has 4 whole symbols and 1 half symbol. How many books does it show?", "27", ["Half a symbol is 3 books.", "4 × 6 plus 3."], [["Four whole symbols: 4 × 6 = 24."], ["Half symbol: 3. Total 24 + 3 = 27.", "27"]])
      ],
      cards: [
        { front: "Frequency", back: "How many times a value or category occurs in the data." },
        { front: "How do tally marks group?", back: "In fives: four strokes with the fifth crossing them." },
        { front: "What does the key of a pictograph tell you?", back: "How much one symbol stands for." },
        { front: "Value shown by a pictograph row", back: "Number of symbols × value of one symbol (plus the part for a half symbol)." },
        { front: "Why can a survey be biased?", back: "If you ask only some people, their answers may not represent everyone." },
        { front: "Frequencies add up to…", back: "The number of observations, if each gives exactly one answer." }
      ]
    },
    {
      id: t2, title: "Bar graphs: reading and drawing",
      sections: [
        { heading: "Parts of a bar graph",
          body: "A **bar graph** has bars of equal width with equal gaps. Each bar's length is in proportion to the quantity, measured from a common zero line. One axis names the categories. The other axis has a **scale** with equal divisions and labelled units. Add a title that says what the graph shows.\n\nBars can be vertical or horizontal.",
          visual: books,
          keyPoints: ["Equal width bars, equal gaps.", "The scale starts at 0 and uses equal divisions.", "Title and axis labels with units."] },
        { heading: "Reading values from the scale",
          body: "Read the title, labels and scale first. If one division stands for 4 and a bar reaches 5 divisions, the value is 5 × 4 = 20.\n\nWhen a bar ends between two marked lines, estimate its place between them. Compare bars with subtraction, and join bars with addition for a total.",
          example: { problem: "In the books graph, how many books were borrowed on Friday and Tuesday together?", steps: ["Friday: 24 books. Tuesday: 8 books.", "Together: 24 + 8 = 32."], answer: "32 books" } },
        { heading: "Drawing a bar graph",
          body: "1. Write the data in a table. 2. Choose a scale that fits the biggest value and makes the other values easy to place. For 12, 8, 20, 16 and 24, a division of 4 works well. 3. Draw equal-width bars from the zero line. 4. Label both axes and give a title.\n\nPlot the real number, not the nearest tick mark.",
          visual: sports },
        { heading: "Graphs that mislead",
          body: "A graph can mislead if the scale is missing, does not start at zero, or has unequal divisions. Two graphs with bars of the same length can show different values if their scales differ.\n\nIn picture graphs, doubling an icon's height and width makes four times the area, which can wrongly look like four times the amount. Use the bar length to read values.",
          keyPoints: ["Check the scale before comparing bars on different graphs.", "Compare lengths from a common zero."] }
      ],
      questions: [
        numeric(t2, 1, 1, "How many books were borrowed on Wednesday?", "20", ["Find the Wednesday bar.", "Use the scale: 1 division = 4 books."], [["The Wednesday bar reaches 5 divisions."], ["5 × 4 = 20", "20"]], { visual: books }),
        numeric(t2, 2, 1, "How many more books were borrowed on Friday than on Tuesday?", "16", ["Read both bars.", "Subtract."], [["Friday 24, Tuesday 8."], ["24 − 8 = 16", "16"]], { visual: books }),
        numeric(t2, 3, 2, "How many books were borrowed in all during the week?", "80", ["Add the five values.", "12 + 8 + 20 + 16 + 24"], [["The values are 12, 8, 20, 16 and 24."], ["12 + 8 + 20 + 16 + 24 = 80", "80"]], { visual: books }),
        choice(t2, 4, 1, "On which day were the most books borrowed?", ["Monday", "Wednesday", "Thursday", "Friday"], 3, ["Find the longest bar.", "Compare with the scale."], [["Friday has the longest bar, 24."], ["Friday has the most books.", "Friday"]], { visual: books }),
        numeric(t2, 5, 2, "On a bar graph, one division stands for 4 and a bar reaches 5 divisions. What does the bar show?", "20", ["Multiply divisions by the value of one division.", "5 × 4"], [["Divisions × value of one division."], ["5 × 4 = 20", "20"]]),
        choice(t2, 6, 2, "You will draw a bar graph of 12, 8, 20, 16 and 24. Which scale is best?", ["1 division = 1", "1 division = 4", "1 division = 50", "1 division = 100"], 1, ["The biggest bar should fit on the page.", "The values should be easy to place."], [["Divisions of 1 would need 24 steps, and 50 or 100 would make all bars tiny."], ["A division of 4 gives bars of 3, 2, 5, 4, 6 divisions.", "1 division = 4"]]),
        numeric(t2, 7, 2, "How many more votes did Hockey get than Kabaddi?", "15", ["Use 1 division = 5 votes.", "Read the two bars."], [["Hockey: 20 votes. Kabaddi: 5 votes."], ["20 − 5 = 15", "15"]], { visual: sports }),
        choice(t2, 8, 3, "Two bar graphs have bars of the same length. Graph A has 1 division = 5 and graph B has 1 division = 10. What can you say?", ["The bars show the same value", "B's bars show larger values", "A's bars show larger values", "The graphs are wrong"], 1, ["The same length means the same number of divisions.", "A division is worth more in B."], [["Same length means the same number of divisions."], ["Each division is worth more in B, so B's bars show larger values.", "B's bars show larger values"]])
      ],
      cards: [
        { front: "Reading a bar value", back: "Number of divisions × value of one division. Check the scale first." },
        { front: "What should a bar graph always have?", back: "A title, labelled axes with units, equal-width bars and a scale that starts at 0." },
        { front: "Choosing a scale", back: "Fit the biggest value and make the other values easy to place (for example 4 for 12, 8, 20, 16, 24)." },
        { front: "How do graphs mislead?", back: "A missing or uneven scale, a scale that does not start at 0, or icons that grow in both directions." },
        { front: "Plot the real count or the nearest tick?", back: "The real count, between the tick marks if needed." },
        { front: "Two bars of equal length on graphs with different scales", back: "They can show different values. Always check each scale." }
      ]
    }
  ]
};
