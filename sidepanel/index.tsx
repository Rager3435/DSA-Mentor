import "../styles/globals.css"

import { useState } from "react"

import Header from "../components/Header"
import { generateHints } from "../services/gemini"

function SidePanel() {
  const [response, setResponse] = useState<any>(null)
  const [currentLevel, setCurrentLevel] = useState(1)
  const [loading, setLoading] = useState(false)

  async function testAI() {
    setLoading(true)

    try {
      const data =
        await chrome.storage.local.get(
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

      console.log(
        "Problem sent to AI:",
        prompt
      )

      const result =
        await generateHints(prompt)

      console.log(
        "AI RESULT:",
        result
      )

      setCurrentLevel(1)
      setResponse(result)
    } catch (error) {
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  return (
  <div className="min-h-screen overflow-hidden bg-slate-950 text-white">
    {/* Background */}
    <div className="fixed inset-0 -z-10">
      <div className="absolute left-[-100px] top-[-100px] h-72 w-72 rounded-full bg-violet-600/20 blur-3xl" />
      <div className="absolute right-[-100px] top-[250px] h-72 w-72 rounded-full bg-cyan-500/20 blur-3xl" />
      <div className="absolute bottom-[-100px] left-[50px] h-72 w-72 rounded-full bg-fuchsia-500/20 blur-3xl" />
    </div>

    {/* Header */}
    <div className="border-b border-white/10 bg-white/5 backdrop-blur-xl">
      <div className="px-6 py-6">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 to-purple-700 text-2xl shadow-lg shadow-violet-500/30">
            🤖
          </div>

          <div>
            <h1 className="text-4xl font-extrabold tracking-tight">
              AI DSA Mentor
            </h1>

            <p className="mt-1 text-slate-400">
              Train your problem-solving intuition.
            </p>
          </div>
        </div>
      </div>
    </div>

    {/* Main */}
    <div className="px-6 py-8">
      {/* Generate Button */}
      <button
        onClick={testAI}
        disabled={loading}
        className="group w-full rounded-2xl bg-gradient-to-r from-violet-600 via-purple-600 to-fuchsia-600 px-6 py-4 font-semibold shadow-lg shadow-violet-600/30 transition-all duration-300 hover:scale-[1.02] hover:shadow-violet-500/50 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {loading ? (
          <span className="flex items-center justify-center gap-2">
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
            Generating Hints...
          </span>
        ) : (
          "Generate AI Hints"
        )}
      </button>

      {response && (
        <div className="mt-6 space-y-5">

          {/* Pattern */}
          {response?.pattern && (
            <div className="rounded-3xl border border-white/10 bg-white/5 p-5 backdrop-blur-xl shadow-xl">
              <h3 className="mb-3 text-lg font-semibold text-violet-300">
                🏷 Pattern
              </h3>

              <p className="text-lg font-medium text-white">
                {response.pattern}
              </p>
            </div>
          )}

          {/* Difficulty */}
          {response?.difficultyAnalysis && (
            <div className="rounded-3xl border border-white/10 bg-white/5 p-5 backdrop-blur-xl shadow-xl">
              <h3 className="mb-3 text-lg font-semibold text-amber-300">
                📊 Difficulty Analysis
              </h3>

              <p className="leading-7 text-slate-200">
                {response.difficultyAnalysis}
              </p>
            </div>
          )}

          {/* Thinking */}
          <div className="rounded-3xl border border-white/10 bg-white/5 p-5 backdrop-blur-xl shadow-xl">
            <h3 className="mb-3 text-lg font-semibold text-violet-300">
              💡 Thinking Hint
            </h3>

            <p className="leading-7 text-slate-200 whitespace-pre-wrap">
              {response?.thinkingHint}
            </p>
          </div>

          {/* Strategy */}
          {currentLevel >= 2 && (
            <div className="rounded-3xl border border-white/10 bg-white/5 p-5 backdrop-blur-xl shadow-xl">
              <h3 className="mb-3 text-lg font-semibold text-blue-300">
                🎯 Strategy Hint
              </h3>

              <p className="leading-7 text-slate-200 whitespace-pre-wrap">
                {response?.strategyHint}
              </p>
            </div>
          )}

          {/* Solution */}
          {currentLevel >= 3 && (
            <div className="rounded-3xl border border-white/10 bg-white/5 p-5 backdrop-blur-xl shadow-xl">
              <h3 className="mb-5 text-lg font-semibold text-green-300">
                🚀 Solution Reveal
              </h3>

              <div className="space-y-6">

                <div>
                  <h4 className="mb-2 font-semibold text-slate-300">
                    Explanation
                  </h4>

                  <p className="leading-7 text-slate-200 whitespace-pre-wrap">
                    {response?.solutionReveal?.explanation}
                  </p>
                </div>

                <div>
                  <h4 className="mb-2 font-semibold text-slate-300">
                    Code
                  </h4>

                  <div className="overflow-hidden rounded-2xl border border-slate-700 shadow-lg">
                    <div className="flex items-center justify-between border-b border-slate-700 bg-slate-900 px-4 py-3">
                      <span className="text-xs uppercase tracking-wider text-slate-400">
                        Python
                      </span>

                      <span className="text-xs text-green-400">
                        Optimal Solution
                      </span>
                    </div>

                    <pre className="max-h-[500px] overflow-auto bg-black p-5 text-sm leading-7 text-green-400">
                      <code>
                        {typeof response?.solutionReveal?.code ===
                        "string"
                          ? response.solutionReveal.code
                          : JSON.stringify(
                              response?.solutionReveal?.code,
                              null,
                              2
                            )}
                      </code>
                    </pre>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">

                  <div className="rounded-2xl border border-cyan-500/20 bg-cyan-500/5 p-4">
                    <h4 className="mb-2 font-semibold text-cyan-300">
                      ⏱ Time Complexity
                    </h4>

                    <p className="text-slate-200">
                      {
                        response?.solutionReveal
                          ?.timeComplexity
                      }
                    </p>
                  </div>

                  <div className="rounded-2xl border border-pink-500/20 bg-pink-500/5 p-4">
                    <h4 className="mb-2 font-semibold text-pink-300">
                      💾 Space Complexity
                    </h4>

                    <p className="text-slate-200">
                      {
                        response?.solutionReveal
                          ?.spaceComplexity
                      }
                    </p>
                  </div>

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
              className="w-full rounded-2xl bg-gradient-to-r from-violet-600 to-purple-600 px-5 py-4 font-semibold shadow-lg shadow-violet-600/30 transition-all duration-300 hover:scale-[1.02]"
            >
              Reveal Next Hint →
            </button>
          )}
        </div>
      )}
    </div>
  </div>
)
}

export default SidePanel