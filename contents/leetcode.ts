import type { ProblemData } from "../types/problem"

export const config = {
  matches: ["https://leetcode.com/problems/*"]
}

function getProblemData(): ProblemData {
  const title =
    document.querySelector("div.text-title-large")?.textContent || ""

  const description =
    document.querySelector('[data-track-load="description_content"]')
      ?.textContent || ""

  return {
    title,
    description,
    platform: "LeetCode",
    url: window.location.href
  }
}

setTimeout(() => {
  const problemData = getProblemData()

  console.log("Structured Problem Data:", problemData)
}, 3000)