import type { ContentChapter } from "@vidya/contracts";
import { choice, expression, numeric } from "./helpers";

const t1 = "c6-ch5-t1";
const t2 = "c6-ch5-t2";
const t3 = "c6-ch5-t3";

export const ch5: ContentChapter = {
  id: "c6-ch5", number: 5, title: "Prime Time",
  topics: [
    {
      id: t1, title: "Factors and multiples",
      sections: [
        { heading: "Factors and factor pairs",
          body: "A number d is a **factor** of n if n = d × k for some whole number k. Then n is a **multiple** of d, and dividing n by d leaves remainder 0.\n\nList factors in pairs, starting from 1, and stop when the pairs repeat. Every number has 1 and itself as factors.",
          visual: { kind: "table", headers: ["Pair", "Product"], rows: [["1 × 36", "36"], ["2 × 18", "36"], ["3 × 12", "36"], ["4 × 9", "36"], ["6 × 6", "36"]] },
          example: { problem: "List all factors of 36.", steps: ["Find pairs: 1 × 36, 2 × 18, 3 × 12, 4 × 9, 6 × 6.", "6 × 6 repeats, so write 6 once.", "Factors in order: 1, 2, 3, 4, 6, 9, 12, 18, 36."], answer: "Nine factors: 1, 2, 3, 4, 6, 9, 12, 18, 36." },
          keyPoints: ["A number has a limited list of factors but endless multiples.", "Division by 0 is undefined."] },
        { heading: "Common factors and common multiples",
          body: "A **common factor** divides all the given numbers. A **common multiple** is a multiple of all of them.\n\nFor 15 and 20: factors of 15 are 1, 3, 5, 15 and of 20 are 1, 2, 4, 5, 10, 20, so the common factors are 1 and 5. Multiples of 15: 15, 30, 45, 60. Multiples of 20: 20, 40, 60. The first common multiple is 60.",
          keyPoints: ["A common factor is never bigger than the smallest number.", "A common multiple is never smaller than the biggest number."] },
        { heading: "Events that repeat together",
          body: "Common multiples tell you when repeating events meet again. If one light flashes every 6 seconds and another every 8 seconds, both start together. They flash together at common multiples of 6 and 8.",
          example: { problem: "Two lights flash together at the start. One flashes every 6 s, the other every 8 s. When do they next flash together?", steps: ["Multiples of 6: 6, 12, 18, 24, 30.", "Multiples of 8: 8, 16, 24, 32.", "The first number in both lists is 24."], answer: "After 24 seconds" } },
        { heading: "Perfect numbers",
          body: "A **perfect number** equals the sum of its factors other than itself. For 28 the factors are 1, 2, 4, 7, 14 and 28. Without 28 itself: 1 + 2 + 4 + 7 + 14 = 28. So 28 is perfect. List factors in pairs so none is missed.",
          keyPoints: ["Check by listing the factors in pairs so none is missed."] }
      ],
      questions: [
        numeric(t1, 1, 1, "How many factors does 36 have?", "9", ["List the pairs: 1 × 36, 2 × 18, ...", "Count 6 once."], [["The pairs are 1 × 36, 2 × 18, 3 × 12, 4 × 9, 6 × 6."], ["The factors are 1, 2, 3, 4, 6, 9, 12, 18, 36: nine in all.", "9"]]),
        numeric(t1, 2, 1, "What is the biggest common factor of 15 and 20?", "5", ["List the factors of both numbers.", "Which are in both lists?"], [["15: 1, 3, 5, 15. 20: 1, 2, 4, 5, 10, 20."], ["The common factors are 1 and 5, so the biggest is 5.", "5"]]),
        numeric(t1, 3, 1, "What is the smallest number that is a multiple of both 4 and 6?", "12", ["List multiples of 6: 6, 12, ...", "Is it a multiple of 4?"], [["Multiples of 6: 6, 12. Multiples of 4: 4, 8, 12."], ["The first number in both lists is 12.", "12"]]),
        choice(t1, 4, 1, "Is 7 a factor of 42?", ["Yes, 7 × 6 = 42", "No", "Only if 42 is odd", "Cannot tell"], 0, ["Does 7 times a whole number give 42?", "Try 7 × 6."], [["7 × 6 = 42."], ["So 7 is a factor of 42.", "Yes, 7 × 6 = 42"]]),
        numeric(t1, 5, 2, "A light flashes every 6 s and another every 8 s, starting together. After how many seconds do they next flash together?", "24", ["Find the first common multiple.", "Multiples of 8: 8, 16, 24."], [["Multiples of 6: 6, 12, 18, 24. Multiples of 8: 8, 16, 24."], ["The first common multiple is 24.", "24"]]),
        numeric(t1, 6, 2, "Add all the factors of 28 except 28 itself.", "28", ["The factors are 1, 2, 4, 7, 14, 28.", "Leave out 28."], [["Factors other than 28: 1, 2, 4, 7, 14."], ["1 + 2 + 4 + 7 + 14 = 28. So 28 is perfect.", "28"]]),
        numeric(t1, 7, 2, "How many factors does 24 have?", "8", ["Use pairs starting with 1 × 24.", "4 × 6 is a pair."], [["Pairs: 1 × 24, 2 × 12, 3 × 8, 4 × 6."], ["The factors are 1, 2, 3, 4, 6, 8, 12, 24: eight in all.", "8"]]),
        choice(t1, 8, 3, "Two numbers have a common factor. How big can it be?", ["Bigger than both numbers", "No bigger than the smaller number", "Exactly the sum of the numbers", "Always 1"], 1, ["A factor of a number cannot be bigger than the number.", "It must divide the smaller number too."], [["A common factor divides each number, so it cannot exceed the smaller number."], ["So it is no bigger than the smaller number.", "No bigger than the smaller number"]])
      ],
      cards: [
        { front: "Factor", back: "d is a factor of n if n = d × k for a whole number k (n ÷ d leaves 0)." },
        { front: "Factors of 36", back: "1, 2, 3, 4, 6, 9, 12, 18, 36" },
        { front: "Common factors of 15 and 20", back: "1 and 5" },
        { front: "First common multiple of 6 and 8", back: "24" },
        { front: "Perfect number", back: "A number equal to the sum of its factors other than itself. 28 = 1 + 2 + 4 + 7 + 14." },
        { front: "How to list all factors safely", back: "Write factor pairs in order from 1 and stop when they repeat." }
      ]
    },
    {
      id: t2, title: "Primes, composites and co-primes",
      sections: [
        { heading: "Prime and composite numbers",
          body: "A **prime** number has exactly two factors: 1 and itself. A **composite** number has more than two factors. The number 1 has only one factor, and 0 is neither. So 1 and 0 are neither prime nor composite.\n\n2 is the only even prime. Every bigger even number is divisible by 2. Odd does not mean prime: 49 = 7 × 7 is composite.",
          keyPoints: ["Prime: exactly two factors.", "1 is neither prime nor composite.", "2 is the only even prime."] },
        { heading: "The Sieve of Eratosthenes",
          body: "To find primes up to 35: list 2 to 35. Keep 2 and cross out all later multiples of 2. The next number left is 3. Keep it and cross out its multiples. Repeat with 5. Any composite up to 35 has a prime factor of at most 5, so you can stop there. What remains are the primes.",
          visual: { kind: "table", headers: ["Primes up to 35"], rows: [["2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31"]] } },
        { heading: "Co-prime numbers",
          body: "Two numbers are **co-prime** if their only common factor is 1. They do not need to be prime themselves: 8 and 15 are co-prime. Two different primes are co-prime. Two consecutive numbers are always co-prime.\n\nThe first common multiple of two co-prime numbers is their product. For 8 and 15 it is 8 × 15 = 120.",
          example: { problem: "Are 8 and 15 co-prime? What is their first common multiple?", steps: ["Factors of 8: 1, 2, 4, 8. Factors of 15: 1, 3, 5, 15.", "The only common factor is 1, so they are co-prime.", "The first common multiple is 8 × 15 = 120."], answer: "Co-prime, and the first common multiple is 120." } },
        { heading: "Twin primes",
          body: "**Twin primes** are two primes that differ by 2, like 3 and 5, 11 and 13, 29 and 31. Finding some in a list does not prove a rule for all primes.",
          keyPoints: ["Check each number by its factors, not by how it looks."] }
      ],
      questions: [
        choice(t2, 1, 1, "Which number is prime?", ["21", "27", "29", "33"], 2, ["Check for a factor other than 1 and itself.", "21 = 3 × 7."], [["21 = 3 × 7, 27 = 3 × 9 and 33 = 3 × 11 are composite."], ["29 only has the factors 1 and 29. So it is prime.", "29"]]),
        choice(t2, 2, 1, "Is 1 a prime number?", ["Yes", "No, it is neither prime nor composite", "No, it is composite", "Only in Class 6"], 1, ["How many factors does 1 have?", "A prime needs exactly two."], [["The number 1 has only one factor."], ["A prime needs exactly two, so 1 is neither prime nor composite.", "No, it is neither prime nor composite"]]),
        numeric(t2, 3, 2, "How many prime numbers are less than 20?", "8", ["Start 2, 3, 5, 7, ...", "Remember 2 is prime."], [["The primes below 20 are 2, 3, 5, 7, 11, 13, 17, 19."], ["That is 8 primes.", "8"]]),
        choice(t2, 4, 1, "Which is the only even prime number?", ["0", "2", "4", "6"], 1, ["Every even number above 2 divides by 2.", "Which even number has just two factors?"], [["Larger even numbers have 2 as an extra factor."], ["Only 2 is an even prime.", "2"]]),
        choice(t2, 5, 2, "Which pair is co-prime?", ["6 and 9", "8 and 15", "10 and 15", "12 and 18"], 1, ["Find the common factors.", "6 and 9 share 3."], [["6 and 9 share 3, 10 and 15 share 5, 12 and 18 share 2, 3 and 6."], ["8 and 15 share only the factor 1.", "8 and 15"]]),
        numeric(t2, 6, 2, "8 and 15 are co-prime. What is their first common multiple?", "120", ["For co-prime numbers multiply them.", "8 × 15"], [["The first common multiple of co-prime numbers is the product."], ["8 × 15 = 120", "120"]]),
        numeric(t2, 7, 2, "Twin primes differ by 2. Pairs so far: (3, 5), (5, 7), (11, 13). What is the smaller number of the next pair?", "17", ["After 13, the next primes are 17 and 19.", "Check the difference."], [["The primes after 13 are 17 and 19, and 19 − 17 = 2."], ["The smaller number is 17.", "17"]]),
        choice(t2, 8, 3, "Which of these odd numbers is composite?", ["31", "37", "41", "49"], 3, ["Try small primes: 3, 5, 7.", "7 × 7 = ?"], [["31, 37 and 41 have no factors other than 1 and themselves."], ["49 = 7 × 7, so it is composite.", "49"]]),
        numeric(t2, 9, 3, "How many primes are there up to 35?", "11", ["List them with the sieve.", "2, 3, 5, 7, 11, ..."], [["The primes up to 35 are 2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31."], ["That is 11 primes.", "11"]])
      ],
      cards: [
        { front: "Prime number", back: "A number with exactly two factors: 1 and itself." },
        { front: "Composite number", back: "A number with more than two factors." },
        { front: "Is 1 prime?", back: "No. It is neither prime nor composite (only one factor)." },
        { front: "Only even prime", back: "2" },
        { front: "Co-prime numbers", back: "Numbers whose only common factor is 1, such as 8 and 15." },
        { front: "First common multiple of co-prime numbers", back: "Their product. 8 and 15 give 120." },
        { front: "Primes up to 35", back: "2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31" }
      ]
    },
    {
      id: t3, title: "Prime factorisation and divisibility",
      sections: [
        { heading: "Factor trees",
          body: "A **prime factorisation** writes a number as a product of primes. Split the number into two factors, split any composite factor again, and stop when every leaf is prime. Then check by multiplying back.\n\n84 = 7 × 12 = 7 × 3 × 4 = 2 × 2 × 3 × 7. The primes and how often each appears are the same however you split. A prime like 13 is its own factorisation.",
          example: { problem: "Write 60 as a product of primes.", steps: ["60 = 6 × 10.", "6 = 2 × 3 and 10 = 2 × 5.", "So 60 = 2 × 2 × 3 × 5.", "Check: 4 × 3 × 5 = 60."], answer: "2 × 2 × 3 × 5" },
          keyPoints: ["Repeated primes count: 2 × 2 not just 2.", "1 has no prime factors."] },
        { heading: "Divisibility from prime factors",
          body: "d divides n when every prime in d appears in n at least as many times. Since 84 = 2 × 2 × 3 × 7, 28 = 2 × 2 × 7 divides 84. But 8 = 2 × 2 × 2 needs three 2s, and 84 has only two, so 8 does not divide 84.\n\nCareful: 4 and 6 both divide 12, but 4 × 6 = 24 does not divide 12, since they share a factor 2.",
          keyPoints: ["Count each prime, including repeats.", "If two co-prime numbers divide n, so does their product."] },
        { heading: "Tests for 2, 5 and 10",
          body: "Look at the last digit. A number is divisible by **2** if it ends in 0, 2, 4, 6 or 8. It is divisible by **5** if it ends in 0 or 5. It is divisible by **10** if it ends in 0. For example 470 ends in 0, so 2, 5 and 10 all divide it.",
          visual: { kind: "table", headers: ["Divisor", "Test", "Example"], rows: [["2", "last digit 0, 2, 4, 6, 8", "358"], ["5", "last digit 0 or 5", "745"], ["10", "last digit 0", "470"]] } },
        { heading: "Tests for 4 and 8",
          body: "Since 100 is divisible by 4, look at the **last two digits** for 4. Since 1,000 is divisible by 8, look at the **last three digits** for 8.\n\nFor 6,124: the last two digits 24 divide by 4, so 6,124 is divisible by 4. The last three digits 124 divided by 8 leave remainder 4, so 6,124 is not divisible by 8.",
          example: { problem: "Is 6,124 divisible by 4? By 8?", steps: ["Last two digits: 24. 24 ÷ 4 = 6, so yes for 4.", "Last three digits: 124. 124 ÷ 8 = 15 remainder 4, so no for 8."], answer: "Divisible by 4, not by 8." } }
      ],
      questions: [
        expression(t3, 1, 2, "Write 84 as a product of primes. Use * for multiplication, for example 2*3.", "2*2*3*7", ["Start with 84 = 7 × 12.", "Split 12 again."], [["84 = 7 × 12 and 12 = 3 × 4 = 3 × 2 × 2."], ["84 = 2 × 2 × 3 × 7", "2 \\times 2 \\times 3 \\times 7"]]),
        expression(t3, 2, 2, "Write 60 as a product of primes. Use * for multiplication.", "2*2*3*5", ["60 = 6 × 10.", "Split 6 and 10."], [["60 = 6 × 10 = (2 × 3) × (2 × 5)."], ["60 = 2 × 2 × 3 × 5", "2 \\times 2 \\times 3 \\times 5"]]),
        choice(t3, 3, 1, "Which statement is true about 6,124?", ["Divisible by 4 and by 8", "Divisible by 4 but not by 8", "Divisible by 8 but not by 4", "Not divisible by 4 or 8"], 1, ["Use the last two digits for 4.", "Use the last three digits for 8."], [["Last two digits 24 ÷ 4 = 6, so 4 divides it. Last three digits 124 ÷ 8 leave remainder 4."], ["So it is divisible by 4 but not by 8.", "Divisible by 4 but not by 8"]]),
        numeric(t3, 4, 2, "What is the remainder when 124 is divided by 8?", "4", ["8 × 15 = 120.", "How much is left?"], [["8 × 15 = 120."], ["124 − 120 = 4", "4"]]),
        choice(t3, 5, 1, "Which number is divisible by 2, 5 and 10?", ["475", "470", "472", "485"], 1, ["It must end in 0.", "Check the last digit."], [["A number divisible by 10 ends in 0, and then 2 and 5 divide it too."], ["470 ends in 0.", "470"]]),
        choice(t3, 6, 2, "84 = 2 × 2 × 3 × 7. Does 28 divide 84?", ["Yes, 28 = 2 × 2 × 7 and all these primes are in 84", "No, 28 is too big", "No, 84 has no 7", "Only if 28 is prime"], 0, ["Factorise 28.", "Are its primes all in 84?"], [["28 = 2 × 2 × 7. The two 2s and the 7 all appear in 84."], ["So 28 divides 84.", "Yes, 28 = 2 × 2 × 7 and all these primes are in 84"]]),
        numeric(t3, 7, 2, "What number is 2 × 2 × 3 × 3 × 5?", "180", ["Multiply step by step.", "4 × 9 = 36."], [["2 × 2 = 4 and 3 × 3 = 9, so 4 × 9 = 36."], ["36 × 5 = 180", "180"]]),
        choice(t3, 8, 3, "4 and 6 both divide 12. Does 4 × 6 = 24 divide 12?", ["Yes", "No, because 4 and 6 share the factor 2", "Yes, because 24 is even", "Only if 12 is prime"], 1, ["24 is bigger than 12.", "4 and 6 are not co-prime."], [["24 is bigger than 12, so it cannot divide 12."], ["This works only for co-prime numbers. 4 and 6 share the factor 2.", "No, because 4 and 6 share the factor 2"]]),
        numeric(t3, 9, 3, "What is the smallest 3-digit number divisible by 8?", "104", ["100 ÷ 8 leaves 4.", "Add the right amount to reach a multiple of 8."], [["100 ÷ 8 = 12 remainder 4, so 100 is not a multiple of 8."], ["The next multiple is 8 × 13 = 104.", "104"]])
      ],
      cards: [
        { front: "Prime factorisation of 84", back: "2 × 2 × 3 × 7" },
        { front: "Prime factorisation of 60", back: "2 × 2 × 3 × 5" },
        { front: "Test for divisibility by 2, 5 and 10", back: "2: last digit 0, 2, 4, 6, 8. 5: last digit 0 or 5. 10: last digit 0." },
        { front: "Test for divisibility by 4", back: "The number made by the last two digits is divisible by 4." },
        { front: "Test for divisibility by 8", back: "The number made by the last three digits is divisible by 8." },
        { front: "d divides n using primes", back: "Every prime in d appears in n at least as many times." },
        { front: "If 4 and 6 both divide n, must 24?", back: "No. They share a factor, so only co-prime pairs can be multiplied this way." }
      ]
    }
  ]
};
