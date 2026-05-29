import "../styles/globals.css"

import { useState } from "react"

import Header from "../components/Header"
import MentorCard from "../components/MentorCard"
import { generateHints } from "../services/gemini"

function SidePanel() {
  const [response, setResponse] = useState("")

  async function testAI() {
    const result = await generateHints(
      "Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target."
    )

    setResponse(result || "No response received.")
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
          <MentorCard
            title="AI Mentor Response"
            content={response}
          />
        )}
      </div>
    </div>
  )
}

export default SidePanel