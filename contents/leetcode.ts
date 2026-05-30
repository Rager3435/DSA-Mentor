import type { ProblemData } from "../types/problem"

export const config = {
  matches: ["https://leetcode.com/problems/*"]
}

function getProblemData(): ProblemData {
  const title =
    document.querySelector("div.text-title-large")?.textContent || ""

  const description =
    document.querySelector(
      '[data-track-load="description_content"]'
    )?.textContent || ""

  return {
    title,
    description,
    platform: "LeetCode",
    url: window.location.href
  }
}

async function saveProblemData() {
  const problemData = getProblemData()

  console.log(
    "Structured Problem Data:",
    problemData
  )

  try {
    await chrome.runtime.sendMessage({
      type: "SAVE_PROBLEM",
      data: problemData
    })

    console.log(
      "Problem sent to background:",
      problemData.title
    )
  } catch (error) {
    console.error(
      "Failed to send problem data:",
      error
    )
  }
}

setTimeout(() => {
  saveProblemData()
}, 3000)