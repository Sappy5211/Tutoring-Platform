import type { ContentChapter } from "@vidya/contracts";
import { choice, numeric, onLine } from "./helpers";

const t1 = "c6-ch10-t1";
const t2 = "c6-ch10-t2";
const t3 = "c6-ch10-t3";

export const ch10: ContentChapter = {
  id: "c6-ch10", number: 10, title: "The Other Side of Zero",
  topics: [
    {
      id: t1, title: "Integers and the number line",
      sections: [
        { heading: "Numbers below zero",
          body: "The **integers** are …, −3, −2, −1, 0, 1, 2, 3, …. Integers greater than 0 are **positive**. Integers less than 0 are **negative**. Zero is neither positive nor negative.\n\nA sign needs a clear zero and a clear positive direction. On a lift, the ground floor can be 0, floors above are positive and basements are negative. A **position** of −4 is a place. A **move** of −4 means going 4 steps down.",
          keyPoints: ["Zero is neither positive nor negative.", "A sign tells direction from a chosen zero.", "Position and movement are different ideas."] },
        { heading: "The integer number line",
          body: "On a horizontal line, numbers increase to the right. Equal steps mean equal differences. The **opposite** of $a$ is $-a$, the same distance from zero on the other side. Zero is its own opposite.\n\nThe distance of −8 from zero is 8, but −8 is **smaller** than −3 because it is further to the left. Do not mix up the size of a number with its place in the order.",
          visual: { kind: "number_line", min: -6, max: 6, step: 1, marks: [{ at: -6 }, { at: -3, label: "-3" }, { at: 0, label: "0" }, { at: 3, label: "3" }, { at: 6 }] },
          keyPoints: ["Further left means smaller.", "Opposites are equal distances from zero.", "Distance from zero is never negative."] },
        { heading: "Ordering integers",
          body: "Put integers in order by their place on the line. Every negative number is smaller than every positive number and smaller than 0. Among negatives, the one closer to zero is greater: −2 > −7.",
          example: { problem: "Write −2, 5, −7, 0 from smallest to greatest.", steps: ["Negatives first, with the furthest left smallest: −7, then −2.", "Then 0, then 5."], answer: "-7, -2, 0, 5" },
          keyPoints: ["Negatives < 0 < positives.", "Among negatives, closer to 0 is greater.", "Check order with the number line."] }
      ],
      questions: [
        choice(t1, 1, 1, "Which is smaller: −8 or −3?", ["-8", "-3", "They are equal", "Cannot tell"], 0, ["Picture them on a number line.", "Which is further left?"], [["−8 is further to the left than −3."], ["Further left means smaller, so −8 is smaller. Answer: -8.", "-8"]]),
        numeric(t1, 2, 1, "What is the opposite of −7?", "7", ["The opposite is the same distance from 0 on the other side.", "Change the sign."], [["−7 is 7 to the left of 0, so its opposite is 7 to the right."], ["The opposite of −7 is 7. Answer: 7.", "7"]]),
        numeric(t1, 3, 1, "How far is −8 from zero on the number line (in steps)?", "8", ["Distance is never negative.", "Count steps to 0."], [["From −8 to 0 is 8 steps."], ["The distance is 8. Answer: 8.", "8"]]),
        onLine(t1, 4, 1, "Place −3 on the number line.", { kind: "number_line", min: -5, max: 5, step: 1, marks: [{ at: -5, label: "-5" }, { at: 0, label: "0" }, { at: 5, label: "5" }] }, -3, 0.3, ["Negatives are to the left of 0.", "Count 3 steps left."], [["Start at 0 and go 3 steps to the left."], ["You land on -3. Answer: -3.", "-3"]]),
        choice(t1, 5, 1, "Which statement about 0 is correct?", ["0 is positive", "0 is negative", "0 is neither positive nor negative", "0 is not an integer"], 2, ["Think about which side of zero 0 is on.", "It is the dividing point."], [["Positive means greater than 0 and negative means less than 0."], ["0 is neither, so it is neither positive nor negative. Answer: 0 is neither positive nor negative.", "0 is neither positive nor negative"]]),
        numeric(t1, 6, 2, "The temperature is 5°C and falls by 9°C. What is the new temperature (in °C)?", "-4", ["Start at 5 and go down 9.", "5 − 5 gets you to 0."], [["Go down 5 to reach 0, then 4 more below zero."], ["The temperature is -4°C. Answer: -4.", "5 - 9 = -4"]]),
        choice(t1, 7, 2, "Which list is in order from smallest to greatest?", ["-2, -7, 0, 5", "-7, -2, 0, 5", "0, -2, -7, 5", "5, 0, -2, -7"], 1, ["Furthest left is smallest.", "−7 is further left than −2."], [["−7 is the leftmost, then −2, then 0, then 5."], ["Answer: -7, -2, 0, 5.", "-7, -2, 0, 5"]]),
        onLine(t1, 8, 2, "Place −6 on the number line.", { kind: "number_line", min: -10, max: 10, step: 2, marks: [{ at: -10, label: "-10" }, { at: 0, label: "0" }, { at: 10, label: "10" }] }, -6, 0.6, ["Each step on this line is 2.", "Three steps of 2 to the left."], [["Each gap is 2. Three gaps left of 0 make 6."], ["The point is -6. Answer: -6.", "-6"]]),
        numeric(t1, 9, 2, "A lift starts at the ground floor (0), goes down 4 floors and then up 7 floors. Which floor does it reach?", "3", ["Down is negative.", "−4 + 7."], [["Going down 4 puts it at −4."], ["Going up 7 from −4 gives 3. Answer: 3.", "-4 + 7 = 3"]])
      ],
      cards: [
        { front: "What are integers?", back: "…, −3, −2, −1, 0, 1, 2, 3, … the whole numbers and their opposites." },
        { front: "Is 0 positive or negative?", back: "Neither." },
        { front: "What is the opposite of $a$?", back: "$-a$, the same distance from zero on the other side. The opposite of 0 is 0." },
        { front: "Which is greater: −2 or −7?", back: "−2, because it is further to the right (closer to 0)." },
        { front: "Position −4 or move −4?", back: "Position −4 is a place 4 below zero. Move −4 is a change of 4 steps down." },
        { front: "What does a sign need to make sense?", back: "A chosen zero and a chosen positive direction." }
      ]
    },
    {
      id: t2, title: "Adding and subtracting integers",
      sections: [
        { heading: "Adding is moving",
          body: "To add $b$ to $a$, start at $a$ and move $b$ steps: right if $b$ is positive, left if $b$ is negative. For $-5 + 9$, start at −5 and go 9 to the right to reach 4.\n\nAdding 0 changes nothing, and $a + (-a) = 0$. To find an unknown move from $a$ to $c$, work out $c - a$.",
          visual: { kind: "number_line", min: -6, max: 6, step: 1, marks: [{ at: -5, label: "-5" }, { at: 4, label: "4" }], highlight: [-5, 4] },
          example: { problem: "Find −5 + 9.", steps: ["Start at −5.", "Move 9 steps right: −4, −3, −2, −1, 0, 1, 2, 3, 4."], answer: "4" },
          keyPoints: ["Start, move, end are three different numbers.", "Positive move: right. Negative move: left.", "$a + (-a) = 0$."] },
        { heading: "Subtracting is the reverse move",
          body: "Subtracting $b$ means undoing the move for adding $b$, so $a - b = a + (-b)$. Likewise $a - (-b) = a + b$. So $-4 - (-7) = -4 + 7 = 3$.\n\nThe **change** from a start $s$ to a target $t$ is $t - s$. From +2 to −5 the change is $-5 - 2 = -7$, and the distance between them is 7. Order matters: $a - b$ and $b - a$ are opposites.",
          example: { problem: "Find 2 − (−7).", steps: ["Subtracting −7 is the same as adding 7.", "2 + 7 = 9."], answer: "9" },
          keyPoints: ["$a - b = a + (-b)$.", "Subtracting a negative is adding a positive.", "Change = target − start."] },
        { heading: "Tokens and the rules",
          body: "Let a positive token be +1 and a negative token be −1. A positive and a negative token together make **zero** (a zero pair). You can add or remove zero pairs without changing the value.\n\nTo find $2 - (-3)$, start with 2 positive tokens. Add 3 zero pairs, then take away the 3 negative tokens. 5 positive tokens remain.\n\nRules: same signs, add the sizes and keep the sign. Unlike signs, subtract the smaller size from the larger and use the sign of the larger. So $-11 + 6 = -5$ and $-4 + (-9) = -13$.",
          visual: { kind: "table", headers: ["Sum", "Rule", "Answer"], rows: [["−4 + (−9)", "Same signs: add sizes, keep sign", "−13"], ["−11 + 6", "Unlike: 11 − 6 = 5, larger size is negative", "−5"], ["2 − (−7)", "Change to 2 + 7", "9"], ["6 − 10", "6 + (−10): unlike", "−4"]] },
          keyPoints: ["A positive and a negative token cancel to zero.", "Same signs: add sizes, keep the sign.", "Unlike signs: subtract sizes, sign of the larger."] }
      ],
      questions: [
        numeric(t2, 1, 1, "Find −5 + 9.", "4", ["Start at −5 on a number line.", "Move 9 to the right."], [["Move 5 to reach 0, then 4 more."], ["−5 + 9 = 4. Answer: 4.", "-5 + 9 = 4"]], { visual: { kind: "number_line", min: -6, max: 6, step: 1, marks: [{ at: -5, label: "-5" }, { at: 4, label: "?" }], highlight: [-5, 4] } }),
        numeric(t2, 2, 1, "Find −4 + (−9).", "-13", ["Both are negative.", "Add the sizes 4 and 9."], [["Same signs: add the sizes, 4 + 9 = 13, and keep the minus sign."], ["−4 + (−9) = -13. Answer: -13.", "-4 + (-9) = -13"]]),
        numeric(t2, 3, 2, "Find −11 + 6.", "-5", ["The signs are unlike.", "Subtract 6 from 11, then choose the sign."], [["11 − 6 = 5. The larger size, 11, is negative."], ["So −11 + 6 = -5. Answer: -5.", "-11 + 6 = -5"]]),
        numeric(t2, 4, 2, "Find 2 − (−7).", "9", ["Subtracting −7 is the same as adding 7.", "2 + 7."], [["2 − (−7) = 2 + 7."], ["2 + 7 = 9. Answer: 9.", "2 + 7 = 9"]]),
        numeric(t2, 5, 2, "Find −4 − (−7).", "3", ["Change the subtraction to addition.", "−4 + 7."], [["Subtracting −7 is adding 7: −4 + 7."], ["Moving 7 right from −4 reaches 3. Answer: 3.", "-4 + 7 = 3"]]),
        numeric(t2, 6, 2, "Find 6 − 10.", "-4", ["6 − 10 = 6 + (−10).", "Go 10 left from 6."], [["Go left 6 to reach 0, then 4 more."], ["6 − 10 = -4. Answer: -4.", "6 - 10 = -4"]]),
        numeric(t2, 7, 3, "Using tokens, find 2 − (−3). Start with 2 positive tokens, add zero pairs, then remove 3 negative tokens.", "5", ["You need 3 negative tokens available to remove.", "Add 3 zero pairs."], [["Add 3 zero pairs (each +1 and −1). Now there are 5 positive and 3 negative tokens, still worth 2."], ["Remove the 3 negative tokens. 5 positive tokens are left, so 2 − (−3) = 5. Answer: 5.", "2 - (-3) = 5"]]),
        numeric(t2, 8, 2, "A bug moves from +2 to −5 on a number line. What is the change (target − start)?", "-7", ["Change = target − start.", "−5 − 2."], [["Change = −5 − 2."], ["−5 − 2 = -7. Answer: -7.", "-5 - 2 = -7"]]),
        numeric(t2, 9, 3, "Find 0 − 6.", "-6", ["0 − a = −a.", "Think of a start at zero and a move of 6 to the left."], [["Subtracting 6 from 0 moves 6 steps to the left of 0."], ["0 − 6 = -6. Answer: -6.", "0 - 6 = -6"]]),
        numeric(t2, 10, 3, "Find −8 + 8 + (−3).", "-3", ["−8 + 8 is a zero pair.", "Then add −3."], [["−8 + 8 = 0."], ["0 + (−3) = -3. Answer: -3.", "0 + (-3) = -3"]])
      ],
      cards: [
        { front: "Adding a negative number", back: "Move left. Same as subtracting its size." },
        { front: "$a - b$ in terms of addition", back: "$a - b = a + (-b)$." },
        { front: "$a - (-b)$", back: "$a + b$. Subtracting a negative is adding a positive." },
        { front: "$-4 - (-7)$", back: "$-4 + 7 = 3$." },
        { front: "How do you add integers with unlike signs?", back: "Subtract the smaller size from the larger. Keep the sign of the larger. $-11 + 6 = -5$." },
        { front: "What is a zero pair of tokens?", back: "One +1 and one −1 token. Together they are worth 0." }
      ]
    },
    {
      id: t3, title: "Integers in real life",
      sections: [
        { heading: "Choose zero and direction first",
          body: "Before using signs, decide what 0 means and which direction is positive.\n\n- Money: credits (money in) are positive, debits (money out) are negative. A balance of −80 rupees means 80 rupees owed.\n- Height: sea level can be 0. A hill is above, a lake bed below.\n- Temperature: Celsius can go below 0. From −4°C to 3°C is a rise of 7°C.\n\nThe unit must be the same to add. A rupee amount and a temperature cannot be added just because both are integers.",
          keyPoints: ["State zero, positive direction and unit.", "A negative balance means money owed.", "Rise = new − old."] },
        { heading: "Differences in context",
          body: "To find how far apart two values are, subtract the smaller from the greater. A hill 120 m above sea level and a lake bed 15 m below sea level are $120 - (-15) = 135$ m apart in height.\n\nOn a timeline there is no year 0: the year after 1 BCE is 1 CE. From the start of 2 BCE to the start of 3 CE passes 1 BCE, 1 CE, 2 CE and 3 CE, which is 4 years.",
          example: { problem: "Find the height difference between a hill at +120 m and a lake bed at −15 m.", steps: ["Subtract the lower height from the higher: 120 − (−15).", "Subtracting −15 is adding 15: 120 + 15 = 135."], answer: "135 m" },
          keyPoints: ["Difference = higher − lower.", "Years have no zero between BCE and CE.", "Check with the number line."] },
        { heading: "Brahmagupta and debts",
          body: "Indian mathematicians such as Brahmagupta wrote rules for fortunes (positive) and debts (negative). Money you have is a fortune and money you owe is a debt. A debt and a fortune of equal size cancel to zero.\n\nThe same rules work for temperature, height and position. Pick the zero and the unit, then use the integer rules from the earlier topic.",
          example: { problem: "You have a debt of 9 rupees and then you are given 9 rupees. What is your balance?", steps: ["The debt is −9 and the gift is +9.", "−9 + 9 = 0."], answer: "0 rupees" },
          keyPoints: ["Fortune is positive and debt is negative.", "Equal fortune and debt cancel to 0.", "The same rules work in every context."] }
      ],
      questions: [
        numeric(t3, 1, 1, "Your bank balance is −250 rupees. You deposit 400 rupees. What is the new balance (in rupees)?", "150", ["A deposit adds.", "−250 + 400."], [["Deposit means add 400 to −250."], ["−250 + 400 = 150 rupees. Answer: 150.", "-250 + 400 = 150"]]),
        numeric(t3, 2, 1, "The temperature rises from −4°C to 3°C. By how many degrees did it rise?", "7", ["Rise = new − old.", "3 − (−4)."], [["Rise = 3 − (−4) = 3 + 4."], ["The rise is 7°C. Answer: 7.", "3 - (-4) = 7"]]),
        numeric(t3, 3, 2, "A diver is at −30 m (30 m below sea level) and rises 12 m. What is the new height (in m)?", "-18", ["Rising is adding.", "−30 + 12."], [["Rising 12 m means +12."], ["−30 + 12 = -18, so the diver is at -18 m. Answer: -18.", "-30 + 12 = -18"]]),
        numeric(t3, 4, 2, "Your balance is 120 rupees. You spend 200 rupees. What is the balance now (in rupees)?", "-80", ["Spending is subtracting.", "120 − 200."], [["Spending 200 means 120 − 200."], ["120 − 200 = -80 rupees, so 80 rupees are owed. Answer: -80.", "120 - 200 = -80"]]),
        numeric(t3, 5, 2, "At 8 am the temperature is −3°C. At noon it is 6°C. What is the change (in °C)?", "9", ["Change = noon − 8 am.", "6 − (−3)."], [["Change = 6 − (−3) = 6 + 3."], ["The change is 9°C. Answer: 9.", "6 - (-3) = 9"]]),
        numeric(t3, 6, 3, "A hill is 120 m above sea level and a lake bed is 15 m below sea level. How many metres higher is the hill than the lake bed?", "135", ["Heights are +120 and −15.", "Higher − lower."], [["Difference = 120 − (−15)."], ["120 − (−15) = 120 + 15 = 135 m. Answer: 135.", "120 + 15 = 135"]]),
        choice(t3, 7, 2, "A balance of −50 rupees means...", ["You have 50 rupees", "You owe 50 rupees", "You have 0 rupees", "You have 100 rupees"], 1, ["A negative balance is below zero.", "Zero means nothing owed or held."], [["Credits are positive, so a negative balance is the opposite of having money."], ["It means you owe 50 rupees. Answer: You owe 50 rupees.", "You owe 50 rupees"]]),
        numeric(t3, 8, 3, "A lift starts at floor −2 (a basement), goes up 5 floors and then down 8 floors. Which floor does it reach?", "-5", ["Up is positive, down is negative.", "−2 + 5 − 8."], [["−2 + 5 = 3."], ["3 − 8 = -5, so it ends at floor -5. Answer: -5.", "3 - 8 = -5"]]),
        numeric(t3, 9, 3, "How many years pass from the beginning of 2 BCE to the beginning of 3 CE? (There is no year 0.)", "4", ["List the year beginnings you pass.", "1 BCE, 1 CE, 2 CE, 3 CE."], [["Going forward from 2 BCE, the next beginnings are 1 BCE, 1 CE, 2 CE, 3 CE."], ["That is 4 steps of one year each, so 4 years. Answer: 4.", "4"]])
      ],
      cards: [
        { front: "What should you decide first when using integers in a story?", back: "What 0 means, which direction is positive, and the unit." },
        { front: "A bank balance of −80 rupees", back: "80 rupees are owed." },
        { front: "How do you find a temperature rise?", back: "New temperature − old temperature. From −4°C to 3°C is 3 − (−4) = 7°C." },
        { front: "Height difference between +120 m and −15 m", back: "$120 - (-15) = 135$ m." },
        { front: "Is there a year 0 between 1 BCE and 1 CE?", back: "No. 1 BCE is followed directly by 1 CE. The number line has 0 but the calendar does not." },
        { front: "Why can't you add 5 rupees and 5°C?", back: "They have different units. Only add quantities of the same kind." }
      ]
    }
  ]
};
