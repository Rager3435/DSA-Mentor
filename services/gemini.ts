const API_KEY = process.env.PLASMO_PUBLIC_GROQ_API_KEY

console.log(
  "Groq Key Prefix:",
  API_KEY?.substring(0, 10)
)

export async function generateHints(
  problemText: string
) {
  try {
    console.log(
      "Groq API Key Loaded:",
      !!API_KEY
    )

    const response = await fetch(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${API_KEY}`,
          "Content-Type": "application/json"
        },

        body: JSON.stringify({
          model: "llama-3.3-70b-versatile",

          response_format: {
            type: "json_object"
          },

          messages: [
            {
              role: "system",
              content: `
You are an expert DSA mentor.

Return ONLY valid JSON.

Schema:

{
  "thinkingHint": "string",
  "strategyHint": "string",
  "solutionReveal": {
    "explanation": "string",
    "code": "string",
    "timeComplexity": "string",
    "spaceComplexity": "string"
  }
}

STRICT RULES

HINT 1:
- Explain why brute force is inefficient.
- Do NOT mention algorithms.
- Do NOT mention data structures.

HINT 2:
- Explicitly name the optimal algorithm,
  pattern, or data structure.
- Explain why it works.
- Do NOT provide code.

HINT 3:
- Give the optimal accepted LeetCode solution.
- explanation = short explanation.
- code = properly formatted Python code.
- timeComplexity = exact complexity.
- spaceComplexity = exact complexity.

CODE RULES:
- Proper indentation.
- Multi-line code only.
- No one-line solutions.
- No pseudocode.
- No brute force solutions.
- Time complexity must match code.

OUTPUT RULES:
- JSON only.
- No markdown.
- No code fences.
- No extra text.
`
            },
            {
              role: "user",
              content: problemText
            }
          ],

          temperature: 0.2,
          max_tokens: 1200
        })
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

    if (!response.ok) {
      return {
        thinkingHint: "API Error",
        strategyHint: "",
        solutionReveal: {
          explanation: JSON.stringify(data),
          code: "",
          timeComplexity: "",
          spaceComplexity: ""
        }
      }
    }

    const content =
      data?.choices?.[0]?.message?.content

    console.log("RAW CONTENT:")
    console.log(content)

    if (!content) {
      return {
        thinkingHint: "No AI response",
        strategyHint: "",
        solutionReveal: {
          explanation: "",
          code: "",
          timeComplexity: "",
          spaceComplexity: ""
        }
      }
    }

    try {
      const parsed = JSON.parse(content)

      return {
        thinkingHint:
          parsed.thinkingHint || "",

        strategyHint:
          parsed.strategyHint || "",

        solutionReveal: {
          explanation:
            parsed.solutionReveal
              ?.explanation || "",

          code:
            parsed.solutionReveal
              ?.code || "",

          timeComplexity:
            parsed.solutionReveal
              ?.timeComplexity || "",

          spaceComplexity:
            parsed.solutionReveal
              ?.spaceComplexity || ""
        }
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
          "Failed to parse AI response",
        strategyHint: "",
        solutionReveal: {
          explanation: content,
          code: "",
          timeComplexity: "",
          spaceComplexity: ""
        }
      }
    }
  } catch (error) {
    console.error("Groq Error:", error)

    return {
      thinkingHint: "Request failed",
      strategyHint: "",
      solutionReveal: {
        explanation: String(error),
        code: "",
        timeComplexity: "",
        spaceComplexity: ""
      }
    }
  }
}