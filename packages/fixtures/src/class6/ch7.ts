import type { ContentChapter } from "@vidya/contracts";
import { choice, numeric, onLine } from "./helpers";

const t1 = "c6-ch7-t1";
const t2 = "c6-ch7-t2";
const t3 = "c6-ch7-t3";
const t4 = "c6-ch7-t4";

export const ch7: ContentChapter = {
  id: "c6-ch7", number: 7, title: "Fractions",
  topics: [
    {
      id: t1, title: "Equal parts and the number line",
      sections: [
        { heading: "Equal sharing makes fractions",
          body: "Cut a whole into $b$ **equal** parts and each part is $\\frac{1}{b}$ of the whole. If $a$ identical wholes are shared equally among $b$ people, each person gets $\\frac{a}{b}$ of a whole. Five loaves shared among 4 people give each person $\\frac{5}{4}$ of a loaf.\n\nThe parts must be equal in size. Four pieces that are unequal are not quarters. Equal parts can have different shapes and still be equal.",
          visual: { kind: "fraction_bar", parts: 8, shaded: 3, label: "3 of 8 equal parts" },
          keyPoints: ["Equal parts are essential.", "$a$ wholes shared among $b$ people: each gets $\\frac{a}{b}$.", "A fraction always refers to a named whole."] },
        { heading: "Numerator and denominator",
          body: "In $\\frac{a}{b}$ the **denominator** $b$ tells how many equal parts make one whole. The **numerator** $a$ counts how many of those parts we take. So $\\frac{7}{9}$ means seven copies of $\\frac{1}{9}$.\n\nA fraction with numerator 1, such as $\\frac{1}{b}$, is a **unit fraction**. A bigger denominator gives a smaller unit fraction, so $\\frac{1}{8}$ is smaller than $\\frac{1}{5}$. The denominator can never be 0. If $a = b$ the fraction is one whole.",
          example: { problem: "What is $\\frac{7}{9}$ made of?", steps: ["The denominator 9 means the whole is cut into 9 equal parts, each worth $\\frac{1}{9}$.", "The numerator 7 means we take 7 of them."], answer: "Seven copies of 1/9" },
          keyPoints: ["Denominator: how many equal parts in a whole.", "Numerator: how many parts are taken.", "Larger denominator, smaller unit fraction."] },
        { heading: "Fractions that measure",
          body: "Fractions measure lengths. A length of $\\frac{9}{4}$ m is nine quarter-metres. That is more than 2 m, because 8 quarters make 2 m.\n\nRepeating a fraction is adding the same unit again. Three lots of $\\frac{2}{5}$ is $\\frac{2+2+2}{5} = \\frac{6}{5}$. Always name the unit you are measuring in.",
          keyPoints: ["$\\frac{9}{4}$ m is nine quarter-metres.", "A fraction can be more than 1.", "Three lots of $\\frac{2}{5}$ is $\\frac{6}{5}$."] },
        { heading: "Fractions on a number line",
          body: "To mark $\\frac{a}{b}$ on a number line, cut each unit gap into $b$ equal steps and move $a$ steps from 0. For $\\frac{11}{6}$, move 6 steps to reach 1, then 5 more.\n\nFractions with the same value sit at the same point, even with different denominators. Count the **gaps** between ticks, not the ticks.",
          visual: { kind: "number_line", min: 0, max: 2, step: 1 / 6, marks: [{ at: 0, label: "0" }, { at: 1, label: "1" }, { at: 2, label: "2" }, { at: 11 / 6, label: "11/6" }] },
          keyPoints: ["Split each unit into $b$ equal gaps.", "Count gaps from zero, not tick marks.", "Equal fractions share one point."] }
      ],
      questions: [
        numeric(t1, 1, 1, "5 equal loaves are shared equally among 4 people. How much does each person get? Give it as a fraction.", "5/4", ["Use a ÷ b = a/b.", "Wholes on top, people on the bottom."], [["Each person gets 5 loaves ÷ 4 people."], ["That is 5/4 of a loaf. Answer: 5/4.", "\\frac{5}{4}"]]),
        numeric(t1, 2, 1, "The bar is cut into 8 equal parts and 3 are shaded. What fraction is shaded?", "3/8", ["The denominator counts all equal parts.", "The numerator counts the shaded parts."], [["There are 8 equal parts in all, and 3 are shaded."], ["The shaded fraction is 3/8. Answer: 3/8.", "\\frac{3}{8}"]], { visual: { kind: "fraction_bar", parts: 8, shaded: 3 } }),
        choice(t1, 3, 1, "What does 7/9 mean?", ["7 copies of 1/9", "9 copies of 1/7", "7 + 9", "7 whole things"], 0, ["Which number tells the size of each part?", "The denominator names the unit."], [["The denominator 9 gives the unit, 1/9. The numerator 7 counts the units."], ["So 7/9 is 7 copies of 1/9. Answer: 7 copies of 1/9.", "7 copies of 1/9"]]),
        numeric(t1, 4, 1, "How many quarter-metres make a length of 9/4 m?", "9", ["The denominator 4 means quarter-metres.", "The numerator counts them."], [["9/4 m means 9 copies of 1/4 m."], ["It is 9 quarter-metres. Answer: 9.", "9"]]),
        onLine(t1, 5, 2, "Place 3/4 on the number line.", { kind: "number_line", min: 0, max: 1, step: 0.25, marks: [{ at: 0, label: "0" }, { at: 1, label: "1" }] }, 0.75, 0.05, ["Each gap is 1/4.", "Count 3 gaps from 0."], [["Between 0 and 1 there are 4 equal gaps, each 1/4."], ["Move 3 gaps from 0 to reach 3/4 = 0.75. Answer: 0.75.", "\\frac{3}{4} = 0.75"]]),
        onLine(t1, 6, 2, "Place 11/6 on the number line. Each gap is 1/6.", { kind: "number_line", min: 0, max: 2, step: 1 / 6, marks: [{ at: 0, label: "0" }, { at: 1, label: "1" }, { at: 2, label: "2" }] }, 11 / 6, 0.06, ["6/6 is at 1.", "Go 5 more sixths past 1."], [["6 sixths reach 1."], ["11 − 6 = 5 more sixths past 1, which is 11/6 ≈ 1.833. Answer: 1.833.", "\\frac{11}{6} \\approx 1.833"]]),
        choice(t1, 7, 2, "Which is the larger piece: 1/5 of a cake or 1/8 of the same cake?", ["1/5", "1/8", "They are equal", "Cannot tell"], 0, ["More parts means smaller parts.", "5 parts or 8 parts?"], [["The cake cut into 5 equal parts has bigger pieces than one cut into 8."], ["So 1/5 is larger than 1/8. Answer: 1/5.", "1/5"]]),
        numeric(t1, 8, 2, "A strip is 2/5 m long. Three such strips are joined end to end. How long is the total as a fraction of a metre?", "6/5", ["Add 2/5 three times.", "Same denominator: add numerators."], [["2/5 + 2/5 + 2/5 = (2 + 2 + 2)/5."], ["That is 6/5 m. Answer: 6/5.", "\\frac{6}{5}"]]),
        choice(t1, 9, 3, "A rectangle is cut into 4 pieces of different sizes. Is each piece 1/4?", ["Yes, there are 4 pieces", "No, the parts must be equal", "Yes, if they have the same shape", "Only the largest is 1/4"], 1, ["What must be true of the parts of a fraction?", "Count pieces and compare sizes."], [["A fraction like 1/4 needs 4 equal parts, not just 4 parts."], ["So no: the parts must be equal. Answer: No, the parts must be equal.", "No, the parts must be equal"]])
      ],
      cards: [
        { front: "What does the denominator of a fraction tell you?", back: "How many equal parts make one whole." },
        { front: "What does the numerator tell you?", back: "How many of those equal parts are taken." },
        { front: "$a$ wholes shared equally among $b$ people", back: "Each person gets $\\frac{a}{b}$ of a whole." },
        { front: "What is a unit fraction?", back: "A fraction with numerator 1, like $\\frac{1}{8}$. A bigger denominator gives a smaller unit fraction." },
        { front: "How do you mark $\\frac{11}{6}$ on a number line?", back: "Cut each unit into 6 gaps. Go 6 gaps to reach 1, then 5 more." },
        { front: "Can the denominator be 0?", back: "No. A whole cannot be cut into 0 equal parts." }
      ]
    },
    {
      id: t2, title: "Mixed forms and equivalent fractions",
      sections: [
        { heading: "Mixed fractions",
          body: "If $a < b$ the fraction is less than 1. If $a = b$ it equals 1. If $a > b$ it is more than 1. Divide $a$ by $b$ to get $a = bq + r$ with $0 \\le r < b$. Then $\\frac{a}{b} = q\\frac{r}{b}$, a **mixed fraction**.\n\nTo go back, $q\\frac{r}{b} = \\frac{bq + r}{b}$. A mixed fraction means a whole number **plus** a fraction.",
          example: { problem: "Write $\\frac{23}{7}$ as a mixed fraction.", steps: ["Divide 23 by 7: 23 = 7 × 3 + 2.", "Quotient 3, remainder 2, denominator 7."], answer: "3 2/7" },
          keyPoints: ["Divide to find the whole part and remainder.", "$q\\frac{r}{b} = \\frac{bq + r}{b}$.", "Mixed means whole plus fraction, not multiplied."] },
        { heading: "Equivalent fractions",
          body: "Cut every part into $k$ equal smaller parts. Both the parts taken and the parts in the whole multiply by $k$, so $\\frac{a}{b} = \\frac{ka}{kb}$. For example $\\frac{5}{7} = \\frac{15}{21}$.\n\nWhat you do to the top you must do to the bottom by multiplying or dividing. Adding the same number to both changes the value: $\\frac{1}{2}$ is not $\\frac{4}{5}$.",
          visual: { kind: "fraction_bar", parts: 6, shaded: 3, label: "3/6 = 1/2" },
          example: { problem: "Fill in: $\\frac{5}{7} = \\frac{?}{21}$.", steps: ["The denominator went from 7 to 21, which is × 3.", "Multiply the numerator by 3 too: 5 × 3 = 15."], answer: "15" },
          keyPoints: ["Multiply or divide top and bottom by the same number.", "Equivalent fractions mark the same point.", "Adding to both changes the value."] },
        { heading: "Lowest terms and a quick check",
          body: "A fraction is in **lowest terms** when the top and bottom have no common factor except 1. Divide both by a shared factor, or once by their highest common factor (HCF). For $\\frac{42}{56}$ the HCF is 14, so it becomes $\\frac{3}{4}$.\n\nTo check if $\\frac{a}{b} = \\frac{c}{d}$, test whether $a \\times d = b \\times c$. For $\\frac{8}{12}$ and $\\frac{14}{21}$: $8 \\times 21 = 168$ and $12 \\times 14 = 168$, so they are equal.",
          example: { problem: "Write $\\frac{36}{48}$ in lowest terms.", steps: ["The HCF of 36 and 48 is 12.", "36 ÷ 12 = 3 and 48 ÷ 12 = 4."], answer: "3/4" },
          keyPoints: ["Lowest terms: no common factor except 1.", "Divide top and bottom by the HCF.", "Cross-check: $ad = bc$."] }
      ],
      questions: [
        choice(t2, 1, 1, "Write 23/7 as a mixed fraction.", ["3 2/7", "2 3/7", "3 1/7", "7 2/3"], 0, ["Divide 23 by 7.", "The remainder goes on top."], [["23 = 7 × 3 + 2, so the whole part is 3 and the remainder is 2."], ["So 23/7 = 3 2/7. Answer: 3 2/7.", "3 2/7"]]),
        numeric(t2, 2, 1, "Write 4 3/8 as an improper fraction.", "35/8", ["Whole × denominator + numerator.", "4 × 8 + 3."], [["4 × 8 = 32 and 32 + 3 = 35."], ["So 4 3/8 = 35/8. Answer: 35/8.", "\\frac{35}{8}"]]),
        numeric(t2, 3, 1, "Fill in the missing numerator: 5/7 = ?/21", "15", ["How is 7 changed into 21?", "Do the same to 5."], [["7 × 3 = 21, so the multiplier is 3."], ["The numerator is 5 × 3 = 15. Answer: 15.", "5 \\times 3 = 15"]]),
        numeric(t2, 4, 2, "Write 42/56 in lowest terms.", "3/4", ["Find a common factor of 42 and 56.", "Their HCF is 14."], [["The HCF of 42 and 56 is 14."], ["42 ÷ 14 = 3 and 56 ÷ 14 = 4, so the answer is 3/4. Answer: 3/4.", "\\frac{3}{4}"]]),
        choice(t2, 5, 2, "Are 8/12 and 14/21 equal?", ["Yes, because 8 × 21 = 12 × 14 = 168", "No, because 8 + 12 is not 14 + 21", "No, because 14 is bigger than 8", "Cannot tell"], 0, ["Cross-multiply.", "Compare 8 × 21 and 12 × 14."], [["8 × 21 = 168 and 12 × 14 = 168."], ["The cross-products match, so they are equal. Answer: Yes, because 8 × 21 = 12 × 14 = 168.", "Yes, because 8 × 21 = 12 × 14 = 168"]]),
        numeric(t2, 6, 2, "Write 36/48 in lowest terms.", "3/4", ["Find the HCF of 36 and 48.", "Divide both by it."], [["The HCF of 36 and 48 is 12."], ["36 ÷ 12 = 3 and 48 ÷ 12 = 4, so the answer is 3/4. Answer: 3/4.", "\\frac{3}{4}"]]),
        numeric(t2, 7, 2, "Write 5 1/4 as an improper fraction.", "21/4", ["5 × 4 + 1.", "Keep the denominator 4."], [["5 × 4 = 20 and 20 + 1 = 21."], ["So 5 1/4 = 21/4. Answer: 21/4.", "\\frac{21}{4}"]]),
        numeric(t2, 8, 2, "The bar has 6 equal parts with 4 shaded. Write the shaded fraction in lowest terms.", "2/3", ["First write 4/6.", "Divide top and bottom by 2."], [["The shaded part is 4/6."], ["Divide by 2: 4 ÷ 2 = 2 and 6 ÷ 2 = 3, so 2/3. Answer: 2/3.", "\\frac{2}{3}"]], { visual: { kind: "fraction_bar", parts: 6, shaded: 4 } }),
        choice(t2, 9, 3, "Meera adds 3 to the top and bottom of 1/2 and gets 4/5. Is 4/5 equal to 1/2?", ["Yes, the same was added to both", "No, adding the same number changes the value", "Yes, 4/5 is 1/2 in lowest terms", "Only if 3 is divided out"], 1, ["Check by cross-products: 1 × 5 and 2 × 4.", "5 and 8 are not equal."], [["1 × 5 = 5 and 2 × 4 = 8. They are not equal."], ["So no: adding the same number to top and bottom changes the value. Answer: No, adding the same number changes the value.", "No, adding the same number changes the value"]]),
        numeric(t2, 10, 3, "Fill in the missing numerator: 4/5 = ?/15", "12", ["5 × ? = 15.", "Multiply the numerator by the same number."], [["5 × 3 = 15, so the multiplier is 3."], ["4 × 3 = 12. Answer: 12.", "4 \\times 3 = 12"]])
      ],
      cards: [
        { front: "Proper, improper, mixed", back: "Proper: top < bottom. Improper: top ≥ bottom. Mixed: a whole number plus a fraction." },
        { front: "Change $\\frac{23}{7}$ to a mixed fraction", back: "23 = 7 × 3 + 2, so $3\\frac{2}{7}$." },
        { front: "Change $4\\frac{3}{8}$ to an improper fraction", back: "(4 × 8 + 3) over 8 = $\\frac{35}{8}$." },
        { front: "How do you make an equivalent fraction?", back: "Multiply or divide top and bottom by the same non-zero number." },
        { front: "How do you put a fraction in lowest terms?", back: "Divide top and bottom by their HCF. $\\frac{42}{56} = \\frac{3}{4}$." },
        { front: "Quick test for $\\frac{a}{b} = \\frac{c}{d}$", back: "Check that $a \\times d = b \\times c$." }
      ]
    },
    {
      id: t3, title: "Comparing fractions",
      sections: [
        { heading: "Same denominator or same numerator",
          body: "If the denominators are equal, the fraction with the **larger numerator** is larger: $\\frac{5}{8} > \\frac{3}{8}$. If the numerators are equal, the fraction with the **smaller denominator** is larger: $\\frac{1}{3} > \\frac{1}{5}$, because thirds are bigger pieces than fifths.\n\nAlways compare parts of the same whole.",
          visual: { kind: "fraction_bar", parts: 8, shaded: 5, label: "5/8" },
          keyPoints: ["Same bottom: bigger top wins.", "Same top: smaller bottom wins.", "Compare parts of the same whole."] },
        { heading: "Common denominators and benchmarks",
          body: "To compare fractions with different denominators, rewrite both with a **common denominator**. A common multiple works, and the smallest one keeps numbers small.\n\nCompare $\\frac{5}{8}$ and $\\frac{7}{12}$. The least common multiple of 8 and 12 is 24. $\\frac{5}{8} = \\frac{15}{24}$ and $\\frac{7}{12} = \\frac{14}{24}$, so $\\frac{5}{8}$ is greater.\n\nA **benchmark** like $\\frac{1}{2}$ or 1 can settle a comparison quickly.",
          example: { problem: "Which is greater, $\\frac{2}{3}$ or $\\frac{3}{4}$?", steps: ["The common denominator is 12.", "$\\frac{2}{3} = \\frac{8}{12}$ and $\\frac{3}{4} = \\frac{9}{12}$.", "9 is greater than 8."], answer: "3/4" },
          keyPoints: ["Use a common multiple of the denominators.", "Use the LCM to keep numbers small.", "Benchmarks 1/2 and 1 help."] },
        { heading: "A common mistake",
          body: "Do not compare the tops and bottoms as separate whole numbers. $\\frac{7}{9}$ has a bigger top and a bigger bottom than $\\frac{5}{6}$, but $\\frac{7}{9} = \\frac{14}{18}$ and $\\frac{5}{6} = \\frac{15}{18}$, so $\\frac{5}{6}$ is greater.\n\nOn a number line the greater fraction is further to the right.",
          visual: { kind: "number_line", min: 0, max: 1, step: 0.125, marks: [{ at: 0, label: "0" }, { at: 0.5, label: "1/2" }, { at: 0.625, label: "5/8" }, { at: 1, label: "1" }] },
          keyPoints: ["Never compare tops and bottoms separately.", "Convert to one unit, then compare.", "Further right on the line means greater."] }
      ],
      questions: [
        choice(t3, 1, 1, "Which is greater: 3/8 or 5/8?", ["3/8", "5/8", "They are equal", "Cannot tell"], 1, ["Same denominator.", "Compare the numerators."], [["Both are eighths, so compare 3 and 5."], ["5 is greater than 3, so 5/8 is greater. Answer: 5/8.", "5/8"]]),
        choice(t3, 2, 1, "Which is greater: 1/3 or 1/5?", ["1/3", "1/5", "They are equal", "Cannot tell"], 0, ["Same numerator.", "Which whole is cut into fewer parts?"], [["With the same top, the fraction with the smaller bottom is bigger."], ["3 is smaller than 5, so 1/3 is greater. Answer: 1/3.", "1/3"]]),
        choice(t3, 3, 2, "Which is greater: 5/8 or 7/12?", ["5/8", "7/12", "They are equal", "Cannot tell"], 0, ["The LCM of 8 and 12 is 24.", "Rewrite both with denominator 24."], [["5/8 = 15/24 and 7/12 = 14/24."], ["15 is greater than 14, so 5/8 is greater. Answer: 5/8.", "5/8"]]),
        choice(t3, 4, 2, "Which is greater: 2/3 or 3/4?", ["2/3", "3/4", "They are equal", "Cannot tell"], 1, ["Use 12 as the common denominator.", "2/3 = 8/12."], [["2/3 = 8/12 and 3/4 = 9/12."], ["9 is greater than 8, so 3/4 is greater. Answer: 3/4.", "3/4"]]),
        choice(t3, 5, 2, "Which fraction is greater than 1/2?", ["3/7", "4/9", "5/9", "2/5"], 2, ["Half of the bottom number is the benchmark.", "Is the top more than half the bottom?"], [["3/7, 4/9 and 2/5 all have tops less than half the bottom."], ["5 is more than half of 9, so 5/9 is greater than 1/2. Answer: 5/9.", "5/9"]]),
        numeric(t3, 6, 2, "What is the smallest common denominator of 1/6 and 1/4?", "12", ["List multiples of 6 and 4.", "Find the first they share."], [["Multiples of 6: 6, 12. Multiples of 4: 4, 8, 12."], ["The smallest shared multiple is 12. Answer: 12.", "12"]]),
        choice(t3, 7, 3, "Which is greater: 7/9 or 5/6?", ["7/9", "5/6", "7/9, because 7 > 5 and 9 > 6", "They are equal"], 1, ["Use denominator 18.", "7/9 = 14/18."], [["7/9 = 14/18 and 5/6 = 15/18."], ["15 is greater than 14, so 5/6 is greater. Answer: 5/6.", "5/6"]]),
        onLine(t3, 8, 3, "Place 5/8 on the number line. Each gap is 1/8.", { kind: "number_line", min: 0, max: 1, step: 0.125, marks: [{ at: 0, label: "0" }, { at: 1, label: "1" }] }, 0.625, 0.04, ["Each gap is 1/8 = 0.125.", "Count 5 gaps."], [["Between 0 and 1 there are 8 equal gaps."], ["5 gaps from 0 reach 5/8 = 0.625. Answer: 0.625.", "\\frac{5}{8} = 0.625"]]),
        choice(t3, 9, 2, "Which is the smallest of 1/2, 3/8, 5/6 and 2/3?", ["1/2", "3/8", "5/6", "2/3"], 1, ["Use denominator 24.", "1/2 = 12/24."], [["In 24ths: 1/2 = 12/24, 3/8 = 9/24, 5/6 = 20/24, 2/3 = 16/24."], ["9 is the least, so 3/8 is smallest. Answer: 3/8.", "3/8"]])
      ],
      cards: [
        { front: "Compare fractions with the same denominator", back: "The one with the larger numerator is greater." },
        { front: "Compare fractions with the same numerator", back: "The one with the smaller denominator is greater." },
        { front: "How do you compare $\\frac{5}{8}$ and $\\frac{7}{12}$?", back: "Common denominator 24: $\\frac{15}{24}$ vs $\\frac{14}{24}$, so $\\frac{5}{8}$ is greater." },
        { front: "What is a benchmark fraction?", back: "A familiar fraction like $\\frac{1}{2}$ or 1 used to judge size quickly." },
        { front: "Why is comparing tops and bottoms separately wrong?", back: "A bigger top and bigger bottom can still give a smaller fraction. $\\frac{7}{9} < \\frac{5}{6}$." },
        { front: "Where does the greater fraction sit on a number line?", back: "Further to the right." }
      ]
    },
    {
      id: t4, title: "Adding and subtracting fractions",
      sections: [
        { heading: "Same denominator",
          body: "Fractions with the same denominator are counts of the same unit. Add or subtract the counts and keep the unit: $\\frac{a}{b} \\pm \\frac{c}{b} = \\frac{a \\pm c}{b}$.\n\n$\\frac{3}{7} + \\frac{2}{7} = \\frac{5}{7}$. Then check if the answer can be written in lowest terms.",
          visual: { kind: "fraction_bar", parts: 7, shaded: 5, label: "3/7 + 2/7 = 5/7" },
          keyPoints: ["Add or subtract the numerators only.", "The denominator stays the same.", "Reduce the answer if you can."] },
        { heading: "Different denominators",
          body: "First change both fractions to a common denominator, then add or subtract. Any common multiple works. The least common multiple keeps numbers small. Another way is to use the product of the denominators: $\\frac{a}{b} + \\frac{c}{d} = \\frac{ad + bc}{bd}$.\n\nIn Class 6 the answer of a subtraction is never negative.",
          example: { problem: "Find $\\frac{5}{12} + \\frac{7}{18}$.", steps: ["The LCM of 12 and 18 is 36.", "$\\frac{5}{12} = \\frac{15}{36}$ and $\\frac{7}{18} = \\frac{14}{36}$.", "$\\frac{15}{36} + \\frac{14}{36} = \\frac{29}{36}$."], answer: "29/36" },
          keyPoints: ["Make the denominators the same first.", "Any common multiple works. LCM is neatest.", "Check the result against a benchmark."] },
        { heading: "Mixed fractions",
          body: "Convert mixed fractions to improper fractions, or work with whole and fraction parts. If the fraction part of the first number is too small to subtract, regroup: take 1 whole and turn it into the right number of parts.\n\nFor $4\\frac{1}{6} - 1\\frac{2}{3}$, write $4\\frac{1}{6}$ as $3 + \\frac{7}{6}$ and $1\\frac{2}{3}$ as $1 + \\frac{4}{6}$. Then $2 + \\frac{3}{6} = 2\\frac{1}{2}$. After adding, carry any whole units out of the fraction part.",
          example: { problem: "Find $4\\frac{1}{6} - 1\\frac{2}{3}$.", steps: ["Regroup: $4\\frac{1}{6} = 3\\frac{7}{6}$ and $1\\frac{2}{3} = 1\\frac{4}{6}$.", "Subtract wholes: 3 − 1 = 2. Subtract fractions: $\\frac{7}{6} - \\frac{4}{6} = \\frac{3}{6}$.", "$2\\frac{3}{6} = 2\\frac{1}{2}$."], answer: "2 1/2" },
          keyPoints: ["Regroup 1 whole when the fraction part is too small.", "Carry wholes out after adding.", "Write the unit in word problems."] }
      ],
      questions: [
        numeric(t4, 1, 1, "Find 3/7 + 2/7.", "5/7", ["The denominators are the same.", "Add the numerators."], [["Add the counts of sevenths: 3 + 2 = 5."], ["The sum is 5/7. Answer: 5/7.", "\\frac{5}{7}"]]),
        numeric(t4, 2, 1, "Find 9/10 − 4/10 in lowest terms.", "1/2", ["Subtract the numerators.", "Then reduce."], [["9 − 4 = 5, so the result is 5/10."], ["Divide top and bottom by 5 to get 1/2. Answer: 1/2.", "\\frac{1}{2}"]]),
        numeric(t4, 3, 2, "Find 1/2 + 1/3.", "5/6", ["Common denominator 6.", "1/2 = 3/6."], [["1/2 = 3/6 and 1/3 = 2/6."], ["3/6 + 2/6 = 5/6. Answer: 5/6.", "\\frac{5}{6}"]]),
        numeric(t4, 4, 2, "Find 5/12 + 7/18.", "29/36", ["The LCM of 12 and 18 is 36.", "5/12 = 15/36."], [["5/12 = 15/36 and 7/18 = 14/36."], ["15/36 + 14/36 = 29/36. Answer: 29/36.", "\\frac{29}{36}"]]),
        numeric(t4, 5, 2, "Find 3/4 − 1/6.", "7/12", ["Common denominator 12.", "3/4 = 9/12."], [["3/4 = 9/12 and 1/6 = 2/12."], ["9/12 − 2/12 = 7/12. Answer: 7/12.", "\\frac{7}{12}"]]),
        numeric(t4, 6, 2, "Find 2/5 + 3/10.", "7/10", ["Change 2/5 into tenths.", "2/5 = 4/10."], [["2/5 = 4/10."], ["4/10 + 3/10 = 7/10. Answer: 7/10.", "\\frac{7}{10}"]]),
        numeric(t4, 7, 3, "Find 4 1/6 − 1 2/3. Give the answer as an improper fraction in lowest terms.", "5/2", ["Change both to improper fractions over 6.", "25/6 − 10/6."], [["4 1/6 = 25/6 and 1 2/3 = 5/3 = 10/6."], ["25/6 − 10/6 = 15/6 = 5/2, which is 2 1/2. Answer: 5/2.", "\\frac{5}{2}"]]),
        numeric(t4, 8, 3, "Two ribbons are 3/4 m and 2/3 m long. They are joined end to end. How long is the joined ribbon, as a fraction of a metre?", "17/12", ["Common denominator 12.", "3/4 = 9/12 and 2/3 = 8/12."], [["3/4 = 9/12 and 2/3 = 8/12."], ["9/12 + 8/12 = 17/12 m. Answer: 17/12.", "\\frac{17}{12}"]]),
        numeric(t4, 9, 3, "Find 1 1/2 + 2 3/4. Give the answer as an improper fraction.", "17/4", ["Change to improper fractions: 3/2 and 11/4.", "Common denominator 4."], [["1 1/2 = 3/2 = 6/4 and 2 3/4 = 11/4."], ["6/4 + 11/4 = 17/4, which is 4 1/4. Answer: 17/4.", "\\frac{17}{4}"]])
      ],
      cards: [
        { front: "$\\frac{a}{b} \\pm \\frac{c}{b}$", back: "$\\frac{a \\pm c}{b}$. Add or subtract the numerators and keep the denominator." },
        { front: "What do you do first when denominators differ?", back: "Rewrite both fractions over a common denominator, ideally the LCM." },
        { front: "$\\frac{5}{12} + \\frac{7}{18}$", back: "LCM is 36, so $\\frac{15}{36} + \\frac{14}{36} = \\frac{29}{36}$." },
        { front: "Can you always use the product of the denominators?", back: "Yes. It is a common multiple. Reduce the answer afterwards." },
        { front: "How do you regroup in $4\\frac{1}{6} - 1\\frac{2}{3}$?", back: "$4\\frac{1}{6} = 3\\frac{7}{6}$ so the fraction part is large enough to subtract." },
        { front: "In Class 6, can a fraction subtraction give a negative answer?", back: "No. The first fraction must be at least as big as the second." }
      ]
    }
  ]
};
