export {}

console.log("Background loaded")
console.log("Chrome:", chrome)
console.log("Storage:", chrome.storage)

chrome.sidePanel
  .setPanelBehavior({
    openPanelOnActionClick: true
  })
  .catch(console.error)

chrome.runtime.onMessage.addListener(
  (message) => {
    console.log(message)

    if (message.type === "SAVE_PROBLEM") {
      console.log("Saving problem")

      console.log(
        "Storage object:",
        chrome.storage
      )

      chrome.storage.local.set({
        currentProblem: message.data
      })
    }
  }
)