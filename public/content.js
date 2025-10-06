// content-script.js
console.log(
  "🟢 CONTENT SCRIPT INICIADO - Estou na página:",
  window.location.href
);

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  console.log("📨 MENSAGEM RECEBIDA NO CONTENT SCRIPT:", msg);

  if (msg.action === "get-selected-text") {
    const selectedText = window.getSelection().toString().trim();
    console.log("📝 TEXTO SELECIONADO ENCONTRADO:", selectedText);

    sendResponse({
      text: selectedText,
      success: true,
    });

    return true;
  }

  sendResponse({ success: false });
  return true;
});
