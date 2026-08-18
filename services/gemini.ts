const API_KEY = process.env.PLASMO_PUBLIC_GROQ_API_KEY

const GROQ_URL =
  "https://api.groq.com/openai/v1/chat/completions"

const MODEL = "openai/gpt-oss-20b"

// ============================================================
// DEBUG
// ============================================================

console.log("=== GROQ DSA MENTOR ===")
console.log("Groq API Key Loaded:", !!API_KEY)
console.log(
  "Groq Key Prefix:",
  API_KEY?.substring(0, 10)
)
console.log("Groq Model:", MODEL)

// ============================================================
// TYPES
// ============================================================

export interface SolutionReveal {
  explanation: string
  code: string
  timeComplexity: string
  spaceComplexity: string
}

export interface DSAHintResponse {
  pattern: string
  difficultyAnalysis: string
  thinkingHint: string
  strategyHint: string
  solutionReveal: SolutionReveal
}

// ============================================================
// FALLBACK RESPONSE
// ============================================================

function createErrorResponse(
  message: string
): DSAHintResponse {
  return {
    pattern: "",
    difficultyAnalysis: "",
    thinkingHint: "Unable to generate hints right now.",
    strategyHint: "",
    solutionReveal: {
      explanation: message,
      code: "",
      timeComplexity: "",
      spaceComplexity: ""
    }
  }
}

// ============================================================
// MAIN FUNCTION
// ============================================================

export async function generateHints(
  problemText: string
): Promise<DSAHintResponse> {
  try {
    // --------------------------------------------------------
    // Check API key
    // --------------------------------------------------------

    if (!API_KEY) {
      console.error(
        "❌ Groq API key is missing."
      )

      return createErrorResponse(
        "Groq API key is missing. Check your .env file."
      )
    }

    if (!problemText?.trim()) {
      console.error(
        "❌ Problem text is empty."
      )

      return createErrorResponse(
        "No LeetCode problem text was detected."
      )
    }

    console.log(
      "Groq API Key Loaded:",
      true
    )

    console.log(
      "Groq Model:",
      MODEL
    )

    console.log(
      "Problem Length:",
      problemText.length
    )

    // --------------------------------------------------------
    // SYSTEM PROMPT
    // --------------------------------------------------------

    const systemPrompt = `
You are an expert FAANG-level DSA mentor.

Your goal is NOT to immediately solve the problem.

Your goal is to help the student discover the solution through progressive hints.

Return ONLY valid JSON.

Schema:

{
  "pattern": "string",
  "difficultyAnalysis": "string",
  "thinkingHint": "string",
  "strategyHint": "string",
  "solutionReveal": {
    "explanation": "string",
    "code": "string",
    "timeComplexity": "string",
    "spaceComplexity": "string"
  }
}

Before generating hints, identify the primary DSA pattern.

Examples:

Two Sum -> Hash Map
Container With Most Water -> Two Pointers
Subsets -> Backtracking
Binary Search -> Binary Search
Merge Intervals -> Intervals
LRU Cache -> Hash Map + Doubly Linked List
Kth Largest Element -> Heap
Number of Islands -> DFS/BFS
Coin Change -> Dynamic Programming

Return only the dominant pattern.

Pattern must be one of:

Hash Map
Two Pointers
Sliding Window
Binary Search
Backtracking
DFS
BFS
Dynamic Programming
Greedy
Heap
Trie
Union Find
Monotonic Stack
Intervals
Graph
Math
Bit Manipulation
Recursion
String
Matrix

difficultyAnalysis should contain:

- Easy / Medium / Hard
- One sentence describing the main challenge

Examples:

Easy — Mapping values to indices efficiently.

Medium — Realizing that moving the shorter boundary cannot miss the optimal answer.

Hard — Designing state transitions while avoiding exponential recomputation.

=================================
HINT 1 — THINKING HINT
=================================

Purpose:

Help the student see the key observation.

Rules:

- Explain why the naive approach is problematic.
- Reference the actual problem constraints when relevant.
- Ask a guiding question that nudges toward the insight.
- Focus on the mental model.
- Problem-specific only.
- Explain why brute force fails using constraints when possible.
- End with a guiding question.

DO NOT:

- Mention algorithm names.
- Mention data structures.
- Mention implementation details.
- Mention code.
- Reveal the solution.

Maximum 3 short sentences.

=================================
HINT 2 — STRATEGY HINT
=================================

Purpose:

Help the student justify the pattern.

The student should understand WHY the pattern works for THIS problem, not merely know its name.

Rules:

- Explicitly name the algorithm, technique, or data structure.
- Explain WHY it fits THIS problem.
- Explain the state, pointers, mapping, window, recursion, graph, or DP meaning when applicable.
- Include a tiny concrete example if useful.
- Help the student move from intuition to implementation.
- Name the algorithm, pattern, or data structure.
- Explain WHY the naive approach wastes work.
- Include a tiny concrete example.
- Explain why the chosen pattern fits THIS problem.
- Explain WHY the chosen pattern avoids that wasted work.
- Include a tiny example.
- Ask one final reasoning question.

DO NOT:

- Give code.
- Give pseudocode.
- Reveal the complete implementation.
- Reveal the key implementation trick.
- Reveal pointer movement rules.
- Reveal update formulas.
- Reveal recurrence relations.
- Reveal exact state transitions.

Maximum 5 short sentences.

=================================
HINT 3 — SOLUTION REVEAL
=================================

Provide:

1. explanation
2. code
3. timeComplexity
4. spaceComplexity
5. Mention important edge cases.
6. Add useful comments for non-obvious logic.

Explanation Rules:

- Explain the core logic step-by-step.
- Explain WHY the algorithm works.
- Mention important edge cases.
- Keep concise but educational.

Explanation must contain:

1. Why the algorithm works.
2. What invariant is maintained.
3. Why the chosen move is safe.
4. Important edge cases.

Code Rules:

- Python only.
- Proper indentation.
- Production-quality.
- Meaningful variable names.
- Include useful comments.
- No one-line solutions.
- No compressed tricks.
- No pseudocode.
- No brute force solutions.
- Return the optimal accepted LeetCode solution.

Complexity Rules:

- Must exactly match the code.
- Use standard notation like O(n), O(log n), O(n²).

=================================
PROGRESSION RULES
=================================

Hint 1 must NOT reveal Hint 2.

Hint 2 must NOT reveal implementation details from Hint 3.

Each hint should feel like a natural next step.

=================================
QUALITY RULES
=================================

Bad Hint:

"Use a Hash Map."

Good Hint:

"Think about what information from earlier elements would be useful to remember so future checks become instant."

Bad Hint:

"This can be solved using Dynamic Programming."

Good Hint:

"The same smaller states are being recomputed repeatedly. Consider storing previously solved states so you never solve them twice."

=================================
OUTPUT RULES
=================================

Return ONLY valid JSON.

No markdown.

No code fences.

No extra text.

No explanations outside JSON.

No additional fields.

Do not rename fields.
`

    // --------------------------------------------------------
    // JSON SCHEMA
    // --------------------------------------------------------

    const responseFormat = {
      type: "json_schema",
      json_schema: {
        name: "dsa_mentor_response",
        strict: true,
        schema: {
          type: "object",

          properties: {
            pattern: {
              type: "string"
            },

            difficultyAnalysis: {
              type: "string"
            },

            thinkingHint: {
              type: "string"
            },

            strategyHint: {
              type: "string"
            },

            solutionReveal: {
              type: "object",

              properties: {
                explanation: {
                  type: "string"
                },

                code: {
                  type: "string"
                },

                timeComplexity: {
                  type: "string"
                },

                spaceComplexity: {
                  type: "string"
                }
              },

              required: [
                "explanation",
                "code",
                "timeComplexity",
                "spaceComplexity"
              ],

              additionalProperties: false
            }
          },

          required: [
            "pattern",
            "difficultyAnalysis",
            "thinkingHint",
            "strategyHint",
            "solutionReveal"
          ],

          additionalProperties: false
        }
      }
    }

    // --------------------------------------------------------
    // API REQUEST
    // --------------------------------------------------------

    console.log(
      "🚀 Sending request to Groq..."
    )

    const response = await fetch(
      GROQ_URL,
      {
        method: "POST",

        headers: {
          Authorization: `Bearer ${API_KEY}`,
          "Content-Type": "application/json"
        },

        body: JSON.stringify({
          model: MODEL,

          messages: [
            {
              role: "system",
              content: systemPrompt
            },

            {
              role: "user",
              content: problemText
            }
          ],

          response_format: responseFormat,

          temperature: 0.2,

          max_completion_tokens: 2500
        })
      }
    )

    // --------------------------------------------------------
    // RESPONSE STATUS
    // --------------------------------------------------------

    console.log(
      "Groq Response Status:",
      response.status
    )

    const data = await response.json()

    console.log(
      "Groq Response:",
      JSON.stringify(
        data,
        null,
        2
      )
    )

    // --------------------------------------------------------
    // API ERROR
    // --------------------------------------------------------

    if (!response.ok) {
      const errorMessage =
        data?.error?.message ||
        "Unknown Groq API error."

      const errorCode =
        data?.error?.code ||
        "unknown_error"

      console.error(
        "❌ Groq API Error:",
        errorCode,
        errorMessage
      )

      return createErrorResponse(
        `Groq API Error (${response.status}): ${errorMessage}`
      )
    }

    // --------------------------------------------------------
    // GET AI CONTENT
    // --------------------------------------------------------

    const content =
      data?.choices?.[0]?.message?.content

    console.log(
      "RAW CONTENT:"
    )

    console.log(
      content
    )

    if (!content) {
      console.error(
        "❌ Groq returned empty content."
      )

      return createErrorResponse(
        "Groq returned an empty AI response."
      )
    }

    // --------------------------------------------------------
    // PARSE JSON
    // --------------------------------------------------------

    try {
      const parsed =
        JSON.parse(content)

      console.log(
        "✅ JSON parsed successfully."
      )

      console.log(
        "Pattern:",
        parsed.pattern
      )

      console.log(
        "Difficulty:",
        parsed.difficultyAnalysis
      )

      return {
        pattern:
          parsed.pattern || "",

        difficultyAnalysis:
          parsed.difficultyAnalysis || "",

        thinkingHint:
          parsed.thinkingHint || "",

        strategyHint:
          parsed.strategyHint ||
          "",

        solutionReveal: {
          explanation:
            parsed.solutionReveal?.explanation ||
            "",

          code:
            parsed.solutionReveal?.code ||
            "",

          timeComplexity:
            parsed.solutionReveal?.timeComplexity ||
            "",

          spaceComplexity:
            parsed.solutionReveal?.spaceComplexity ||
            ""
        }
      }

    } catch (parseError) {
      console.error(
        "❌ JSON Parse Error:",
        parseError
      )

      console.error(
        "FAILED CONTENT:",
        content
      )

      return createErrorResponse(
        "The AI returned an invalid JSON response."
      )
    }

  } catch (error) {
    console.error(
      "❌ Groq Network/Runtime Error:",
      error
    )

    return createErrorResponse(
      error instanceof Error
        ? error.message
        : String(error)
    )
  }
}