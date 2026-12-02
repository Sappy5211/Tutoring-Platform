import type { ContentChapter } from "@vidya/contracts";
import { choice, numeric, onLine } from "./helpers";

const t1 = "c6-ch3-t1";
const t2 = "c6-ch3-t2";

export const ch3: ContentChapter = {
  id: "c6-ch3", number: 3, title: "Number Play",
  topics: [
    {
      id: t1, title: "Digits, mental sums and estimation",
      sections: [
        { heading: "Place value and digit sums",
          body: "Each digit in a number has a place weight: ones, tens, hundreds, thousands, and so on. The **digit sum** adds the digits and ignores their weights.\n\nFor 5,037 the digit sum is 5 + 0 + 3 + 7 = 15. Its value is 5 thousands, 0 hundreds, 3 tens and 7 ones. If you rearrange the digits, the digit sum stays 15 but the number changes.",
          visual: { kind: "table", headers: ["Thousands", "Hundreds", "Tens", "Ones"], rows: [["5", "0", "3", "7"]] },
          keyPoints: ["Digit sum adds digits without place weights.", "Rearranging digits keeps the digit sum but changes the value."] },
        { heading: "Largest and smallest numbers from digits",
          body: "To make the **largest** number from some digits, put the biggest digit first, then the next biggest, and so on.\n\nTo make the **smallest** ordinary number, the first digit cannot be 0. Put the smallest non-zero digit first, then the rest from smallest to largest.",
          example: { problem: "Use the digits 3, 0, 7, 5 once each. Make the largest and the smallest 4-digit numbers.", steps: ["Largest: arrange from biggest to smallest: 7, 5, 3, 0 gives 7530.", "Smallest: the first digit cannot be 0, so start with 3. The rest from smallest to largest: 0, 5, 7 gives 3057."], answer: "Largest 7530, smallest 3057." } },
        { heading: "Mental calculation",
          body: "Move numbers to friendly ones, then fix up. 297 + 148: take 3 from 148 and give it to 297, so the sum is 300 + 145 = 445.\n\nIn subtraction, adding or taking the same amount from **both** numbers keeps the difference the same. 642 − 296 = 646 − 300 = 346.",
          keyPoints: ["Regroup so one number is a round number.", "In subtraction, change both numbers by the same amount."] },
        { heading: "Estimation",
          body: "An **estimate** is a quick answer that is close enough. Round to friendly numbers and use ≈.\n\n497 × 19 ≈ 500 × 20 = 10,000. Estimating is a good way to check that an exact answer is sensible. Rounding to the nearest ten: digits 0 to 4 round down, digits 5 to 9 round up.",
          example: { problem: "Estimate 23 seats per row across 13 similar rows.", steps: ["Round 23 to about 20 and 13 to about 15.", "20 × 15 = 300."], answer: "About 300 seats." } }
      ],
      questions: [
        numeric(t1, 1, 1, "What is the digit sum of 5,037?", "15", ["Add the digits only.", "5 + 0 + 3 + 7"], [["Add the four digits."], ["5 + 0 + 3 + 7 = 15", "15"]]),
        numeric(t1, 2, 1, "Using the digits 3, 0, 7, 5 once each, what is the largest 4-digit number?", "7530", ["Biggest digit goes first.", "Order from biggest to smallest."], [["Arrange the digits from biggest to smallest: 7, 5, 3, 0."], ["The number is 7530.", "7530"]]),
        numeric(t1, 3, 2, "Using the digits 3, 0, 7, 5 once each, what is the smallest 4-digit number?", "3057", ["The first digit cannot be 0.", "Start with the smallest non-zero digit."], [["The smallest non-zero digit is 3, so it goes first."], ["Then 0, 5, 7 in increasing order: 3057.", "3057"]]),
        numeric(t1, 4, 1, "Work out 297 + 148 using a friendly number.", "445", ["Make 297 into 300.", "Take 3 from 148."], [["Move 3 from 148 to 297: 300 + 145."], ["300 + 145 = 445", "445"]]),
        numeric(t1, 5, 2, "Work out 642 − 296 by adding 4 to both numbers.", "346", ["Adding the same to both keeps the difference.", "646 − 300"], [["Add 4 to both numbers: 646 − 300."], ["646 − 300 = 346", "346"]]),
        numeric(t1, 6, 2, "Estimate 497 × 19 by rounding to 500 × 20.", "10000", ["500 × 2 = 1000.", "Then multiply by 10."], [["Round 497 to 500 and 19 to 20."], ["500 × 20 = 10,000", "10000"]]),
        choice(t1, 7, 2, "Add any two 3-digit numbers. How many digits can the total have?", ["Always 3", "Always 4", "3 or 4", "2, 3 or 4"], 2, ["Try 100 + 100 and 999 + 999.", "What are the smallest and biggest totals?"], [["The smallest total is 100 + 100 = 200, the largest is 999 + 999 = 1,998."], ["So the total has 3 or 4 digits.", "3 or 4"]]),
        numeric(t1, 8, 3, "How many 3-digit numbers are there (from 100 to 999)?", "900", ["Count from 100 to 999.", "999 − 100 + 1"], [["The count of numbers from 100 to 999 is 999 − 100 + 1."], ["999 − 99 = 900", "900"]])
      ],
      cards: [
        { front: "Digit sum of 5,037", back: "5 + 0 + 3 + 7 = 15" },
        { front: "Smallest 4-digit number from 3, 0, 7, 5", back: "3057. The first digit cannot be 0." },
        { front: "Mental sum trick for 297 + 148", back: "Move 3 across: 300 + 145 = 445." },
        { front: "Subtraction with the same change to both numbers", back: "The difference stays the same. 642 − 296 = 646 − 300." },
        { front: "Estimate 497 × 19", back: "500 × 20 = 10,000 (≈)." },
        { front: "Rounding to the nearest ten", back: "Last digit 0–4 rounds down; 5–9 rounds up." }
      ]
    },
    {
      id: t2, title: "Number lines, games and number puzzles",
      sections: [
        { heading: "Scaled number lines",
          body: "On a number line, equal gaps stand for equal differences. To find each gap, divide the difference between two labelled marks by the number of equal intervals.\n\nFrom 300 to 900 with six equal intervals each interval is (900 − 300) ÷ 6 = 100. The marks are 300, 400, 500, 600, 700, 800, 900.",
          visual: { kind: "number_line", min: 300, max: 900, step: 100, marks: [{ at: 300, label: "300" }, { at: 900, label: "900" }] },
          keyPoints: ["Find the size of one interval first.", "A number line need not start at 0."] },
        { heading: "Neighbours and supercells",
          body: "In a row, a **supercell** is a number strictly bigger than each neighbour next to it. In 5, 1, 7, 3 the supercells are 5 and 7. 5 beats its only neighbour 1. 7 beats 1 and 3. Equal neighbours do not count as bigger.\n\nTwo next-door cells cannot both be supercells.",
          example: { problem: "Find the supercells in 2, 9, 4, 4, 8.", steps: ["2 is not bigger than its neighbour 9.", "9 is bigger than 2 and 4. Supercell.", "The first 4 is not bigger than 9. The second 4 is not bigger than 8, and ties do not count.", "8 is bigger than its only neighbour 4. Supercell."], answer: "9 and 8" } },
        { heading: "Palindromes and reverse-and-add",
          body: "A **palindrome** reads the same both ways, like 7447. For reverse-and-add, reverse the digits, add, and repeat until a palindrome appears.\n\n52 + 25 = 77, a palindrome in one step. 68 + 86 = 154. Then 154 + 451 = 605. Then 605 + 506 = 1111.",
          keyPoints: ["Every two-digit start reaches a palindrome this way (checked by trying them all).", "Nobody knows whether every start does: 196 is still unresolved."] },
        { heading: "Collatz and Kaprekar",
          body: "**Collatz:** if a number is even, halve it. If it is odd, multiply by 3 and add 1. Repeat. From 13: 13, 40, 20, 10, 5, 16, 8, 4, 2, 1. Nobody has proved that every start reaches 1.\n\n**Kaprekar:** take four digits, make the biggest and smallest numbers, and subtract. From 2100: 2100 − 0012 = 2088, then 8820 − 0288 = 8532, then 8532 − 2358 = 6174. Then it stays at 6174.",
          visual: { kind: "table", headers: ["Start", "Step 1", "Step 2", "Step 3", "Step 4"], rows: [["2100", "2088", "8532", "6174", "6174"]] } }
      ],
      questions: [
        numeric(t2, 1, 1, "A number line from 300 to 900 has six equal intervals. What is the size of one interval?", "100", ["Find the difference first: 900 − 300.", "Divide by the number of intervals."], [["The difference is 900 − 300 = 600."], ["600 ÷ 6 = 100", "100"]]),
        onLine(t2, 2, 1, "Mark 700 on the number line.", { kind: "number_line", min: 300, max: 900, step: 100, marks: [{ at: 300, label: "300" }, { at: 900, label: "900" }] }, 700, 20, ["Each interval is 100.", "Count four jumps from 300."], [["One interval is 100. Count four intervals from 300."], ["300 + 400 = 700", "700"]]),
        numeric(t2, 3, 2, "How many supercells are in the row 5, 1, 7, 3?", "2", ["A supercell is bigger than every neighbour.", "Check each number against its neighbours."], [["5 beats 1. 1 does not beat 5. 7 beats 1 and 3. 3 does not beat 7."], ["The supercells are 5 and 7, so there are 2.", "2"]]),
        numeric(t2, 4, 1, "Reverse 52 and add it to 52. What is the result?", "77", ["52 reversed is 25.", "Add 52 and 25."], [["Reverse 52 to get 25."], ["52 + 25 = 77", "77"]]),
        numeric(t2, 5, 2, "Start Collatz at 6 (even: halve, odd: ×3 then +1). How many steps to reach 1?", "8", ["Write the list: 6, 3, 10, …", "Count the arrows, not the numbers."], [["6, 3, 10, 5, 16, 8, 4, 2, 1."], ["There are 8 steps between those 9 numbers.", "8"]]),
        numeric(t2, 6, 1, "In the Collatz process, what comes after 13?", "40", ["13 is odd.", "Multiply by 3 and add 1."], [["13 is odd, so use 3n + 1."], ["3 × 13 + 1 = 40", "40"]]),
        numeric(t2, 7, 3, "Do one Kaprekar step on 3210 (biggest arrangement minus smallest arrangement, keeping four digits).", "3087", ["Biggest is 3210. Smallest uses 0123.", "Subtract 0123."], [["Biggest is 3210 and smallest is 0123."], ["3210 − 123 = 3087", "3087"]]),
        choice(t2, 8, 3, "Is this always, sometimes or never true: the sum of two odd numbers is even?", ["Always", "Sometimes", "Never", "Only for small numbers"], 0, ["Each odd number leaves one unpaired.", "Two unpaired ones can pair up."], [["Each odd number has one left over when paired up. The two left-overs make a pair."], ["So the sum is always even.", "Always"]]),
        choice(t2, 9, 2, "Which number is a palindrome?", ["1212", "1221", "1231", "2112 + 1"], 1, ["Read it backwards.", "Does it match?"], [["Reading 1221 backwards gives 1221."], ["So 1221 is a palindrome.", "1221"]])
      ],
      cards: [
        { front: "Find the size of one interval on a number line", back: "(difference between labels) ÷ (number of equal intervals)." },
        { front: "Supercell", back: "A number strictly bigger than each neighbour. Ties do not count." },
        { front: "Palindrome", back: "A number that reads the same both ways, like 7447." },
        { front: "Collatz rule", back: "Even: halve it. Odd: multiply by 3 and add 1. Repeat. Whether every start reaches 1 is still unproved." },
        { front: "Kaprekar's 4-digit end point", back: "6174. Biggest − smallest arrangement, repeated." },
        { front: "Sum of two odd numbers", back: "Always even." }
      ]
    }
  ]
};
