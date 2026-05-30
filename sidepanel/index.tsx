import "../styles/globals.css"

import { useState } from "react"

import Header from "../components/Header"
import { generateHints } from "../services/gemini"

function SidePanel() {
  const [response, setResponse] = useState<any>(null)
  const [currentLevel, setCurrentLevel] = useState(1)

  async function testAI() {
  const data = await chrome.storage.local.get(
    "currentProblem"
  )

  const problem = data.currentProblem

  if (!problem) {
    alert("No problem detected")
    return
  }

  const prompt = `
Title: ${problem.title}

Description:
${problem.description}
`

  console.log("Problem sent to AI:", prompt)

  const result = await generateHints(prompt)

  console.log("AI RESULT:", result)

  setCurrentLevel(1)
  setResponse(result)
}

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <div className="border-b border-slate-800 bg-white/5 backdrop-blur-lg">
        <div className="mx-auto max-w-3xl px-6 py-5">
          <Header
            title="AI DSA Mentor"
            subtitle="Train your problem-solving intuition."
          />
        </div>
      </div>

      <div className="mx-auto max-w-3xl px-6 py-8">
        <button
          onClick={testAI}
          className="rounded-xl bg-violet-600 px-5 py-3 font-medium hover:bg-violet-500"
        >
          Generate AI Hints
        </button>

        {response && (
          <div className="mt-4 space-y-4">
            {/* Thinking Hint */}
            <div className="rounded-xl border border-slate-700 bg-slate-900 p-4">
              <h3 className="mb-2 text-lg font-semibold text-violet-400">
                💡 Thinking Hint
              </h3>

              <p>{response.thinkingHint}</p>
            </div>

            {/* Strategy Hint */}
            {currentLevel >= 2 && (
              <div className="rounded-xl border border-slate-700 bg-slate-900 p-4">
                <h3 className="mb-2 text-lg font-semibold text-blue-400">
                  🎯 Strategy Hint
                </h3>

                <p>{response.strategyHint}</p>
              </div>
            )}

            {/* Solution Reveal */}
            {currentLevel >= 3 && (
              <div className="rounded-xl border border-slate-700 bg-slate-900 p-4">
                <h3 className="mb-2 text-lg font-semibold text-green-400">
                  🚀 Solution Reveal
                </h3>

                <div className="space-y-4">
                  <div>
                    <h4 className="font-medium text-slate-300">
                      Explanation
                    </h4>
                    <p>{response.solutionReveal?.explanation}</p>
                  </div>

                  <div>
  <h4 className="mb-2 font-medium text-slate-300">
    Code
  </h4>

  <div className="overflow-hidden rounded-xl border border-slate-700">
    <div className="border-b border-slate-700 bg-slate-800 px-4 py-2 text-xs text-slate-400">
      Python
    </div>

    <pre className="max-h-96 overflow-auto bg-black p-4 text-sm leading-6 text-green-400">
      <code>
        {typeof response.solutionReveal?.code === "string"
  ? response.solutionReveal.code
  : JSON.stringify(
      response.solutionReveal?.code,
      null,
      2
    )}
      </code>
    </pre>
  </div>
</div>

                  <div>
                    <h4 className="font-medium text-slate-300">
                      Time Complexity
                    </h4>

                    <p>
                      {response.solutionReveal?.timeComplexity}
                    </p>
                  </div>

                  <div>
                    <h4 className="font-medium text-slate-300">
                      Space Complexity
                    </h4>

                    <p>
                      {response.solutionReveal?.spaceComplexity}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Reveal Button */}
            {currentLevel < 3 && (
              <button
                onClick={() =>
                  setCurrentLevel(currentLevel + 1)
                }
                className="w-full rounded-xl bg-violet-600 px-4 py-3 font-medium hover:bg-violet-500"
              >
                Reveal Next Hint
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export default SidePanel