const API_KEY = process.env.PLASMO_PUBLIC_GROQ_API_KEY

console.log("=== GROQ DEBUG ===")
console.log("Key loaded:", !!API_KEY)
console.log("Key prefix:", API_KEY?.substring(0, 10))

const GROQ_URL =
  "https://api.groq.com/openai/v1/chat/completions"

const MODELS_URL =
  "https://api.groq.com/openai/v1/models"

// Preferred models, in order.
// The code will automatically check which one is available.
const PREFERRED_MODELS = [
  "llama-3.1-8b-instant",
  "llama-3.3-70b-versatile",
  "openai/gpt-oss-20b",
  "openai/gpt-oss-120b",
]

type GroqModel = {
  id?: string
  object?: string
  active?: boolean
}

type GroqModelsResponse = {
  data?: GroqModel[]
  error?: {
    message?: string
    type?: string
    code?: string
  }
}

/**
 * Find a model that is actually available to this API key.
 */
async function getAvailableModel(): Promise<string | null> {
  try {
    console.log("Checking available Groq models...")

    const response = await fetch(MODELS_URL, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${API_KEY}`,
        "Content-Type": "application/json",
      },
    })

    console.log("Models API status:", response.status)

    const data: GroqModelsResponse = await response.json()

    console.log(
      "AVAILABLE GROQ MODELS:",
      JSON.stringify(data, null, 2)
    )

    if (!response.ok) {
      console.error(
        "Could not retrieve Groq models:",
        data
      )

      return null
    }

    const models = data.data || []

    console.log(
      "Model IDs:",
      models.map((model) => model.id)
    )

    /*
     * First try our preferred models.
     */
    for (const preferredModel of PREFERRED_MODELS) {
      const found = models.find(
        (model) =>
          model.id === preferredModel &&
          model.active !== false
      )

      if (found) {
        console.log(
          "Selected Groq model:",
          preferredModel
        )

        return preferredModel
      }
    }

    /*
     * If none of the preferred models are available,
     * find a reasonable text/chat model automatically.
     *
     * Avoid Whisper/audio and Guard models.
     */
    const fallbackModel = models.find((model) => {
      const id = model.id?.toLowerCase() || ""

      return (
        model.active !== false &&
        !id.includes("whisper") &&
        !id.includes("guard") &&
        !id.includes("safeguard") &&
        (
          id.includes("llama") ||
          id.includes("gpt") ||
          id.includes("qwen") ||
          id.includes("mixtral")
        )
      )
    })

    if (fallbackModel?.id) {
      console.log(
        "Using fallback Groq model:",
        fallbackModel.id
      )

      return fallbackModel.id
    }

    console.error(
      "No suitable text generation model was found."
    )

    return null
  } catch (error) {
    console.error(
      "Error while retrieving Groq models:",
      error
    )

    return null
  }
}

/**
 * Generate progressive DSA hints.
 */
export async function generateHints(
  problemText: string
) {
  try {
    console.log(
      "Groq API Key Loaded:",
      !!API_KEY
    )

    if (!API_KEY) {
      return {
        thinkingHint:
          "Groq API key is not loaded.",
        strategyHint: "",
        solutionReveal: {
          explanation:
            "PLASMO_PUBLIC_GROQ_API_KEY was not found.",
          code: "",
          timeComplexity: "",
          spaceComplexity: "",
        },
      }
    }

    /*
     * IMPORTANT:
     * Instead of blindly using one model,
     * ask Groq which models this API key can access.
     */
    const model = await getAvailableModel()

    if (!model) {
      return {
        thinkingHint:
          "No accessible Groq model was found.",
        strategyHint: "",
        solutionReveal: {
          explanation:
            "The API key is loaded, but Groq did not return an accessible text-generation model. Check the AVAILABLE GROQ MODELS output in DevTools.",
          code: "",
          timeComplexity: "",
          spaceComplexity: "",
        },
      }
    }

    console.log(
      "Sending request using model:",
      model
    )

    const response = await fetch(
      GROQ_URL,
      {
        method: "POST",

        headers: {
          Authorization: `Bearer ${API_KEY}`,
          "Content-Type": "application/json",
        },

        body: JSON.stringify({
          model: model,

          response_format: {
            type: "json_object",
          },

          messages: [
            {
              role: "system",

              content: `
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
`,
            },

            {
              role: "user",
              content: problemText,
            },
          ],

          temperature: 0.2,

          max_tokens: 1200,
        }),
      }
    )

    console.log(
      "Response Status:",
      response.status
    )

    const data = await response.json()

    console.log(
      "Groq Response:",
      JSON.stringify(data, null, 2)
    )

    /*
     * Handle API errors.
     */
    if (!response.ok) {
      return {
        thinkingHint: "Request failed",

        strategyHint: "",

        solutionReveal: {
          explanation:
            data?.error?.message ||
            JSON.stringify(data),

          code: "",

          timeComplexity: "",

          spaceComplexity: "",
        },
      }
    }

    /*
     * Extract AI response.
     */
    const content =
      data?.choices?.[0]?.message?.content

    console.log(
      "RAW CONTENT:"
    )

    console.log(content)

    if (!content) {
      return {
        thinkingHint:
          "No AI response received.",

        strategyHint: "",

        solutionReveal: {
          explanation: "",

          code: "",

          timeComplexity: "",

          spaceComplexity: "",
        },
      }
    }

    /*
     * Parse JSON returned by Groq.
     */
    try {
      const parsed =
        JSON.parse(content)

      return {
        pattern:
          parsed.pattern || "",

        difficultyAnalysis:
          parsed.difficultyAnalysis || "",

        thinkingHint:
          parsed.thinkingHint || "",

        strategyHint:
          parsed.strategyHint ||
          parsed.directionHint ||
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
            "",
        },
      }
    } catch (error) {
      console.error(
        "JSON Parse Error:",
        error
      )

      console.log(
        "FAILED CONTENT:",
        content
      )

      return {
        thinkingHint:
          "Failed to parse AI response.",

        strategyHint: "",

        solutionReveal: {
          explanation:
            content,

          code: "",

          timeComplexity: "",

          spaceComplexity: "",
        },
      }
    }
  } catch (error) {
    console.error(
      "Groq Error:",
      error
    )

    return {
      thinkingHint:
        "Request failed.",

      strategyHint: "",

      solutionReveal: {
        explanation:
          String(error),

        code: "",

        timeComplexity: "",

        spaceComplexity: "",
      },
    }
  }
}