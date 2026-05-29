const API_KEY = process.env.PLASMO_PUBLIC_GEMINI_API_KEY

const GEMINI_URL =
  "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent"

export async function generateHints(problemText: string) {
  try {
    const response = await fetch(
      `${GEMINI_URL}?key=${API_KEY}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: `
You are an expert DSA mentor.

Guide students step-by-step without directly revealing full solutions.

Generate:
1. Understanding Hint
2. Observation Hint
3. Strategy Hint

Problem:
${problemText}
                  `
                }
              ]
            }
          ]
        })
      }
    )

    const data = await response.json()

    console.log("Gemini API Response:", data)

    return (
      data?.candidates?.[0]?.content?.parts?.[0]?.text ||
      "No AI text returned."
    )
  } catch (error) {
    console.error("Gemini API Error:", error)

    return "Failed to generate hints."
  }
}