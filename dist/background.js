// background.js
console.log("🔵 BACKGROUND SCRIPT INICIADO");

function openPopupWithText(text) {
  console.log("🪟 ABRINDO POPUP COM TEXTO:", text);

  // Método direto - tentar abrir popup
  chrome.action
    .openPopup?.()
    .then(() => {
      console.log("✅ POPUP ABERTO VIA openPopup");

      // Aguardar e então salvar no storage
      setTimeout(() => {
        console.log("💾 SALVANDO NO STORAGE:", text);
        chrome.storage.local.set({ popupText: text }).then(() => {
          console.log("✅ TEXTO SALVO NO STORAGE");
        });
      }, 200);
    })
    .catch((err) => {
      console.log("❌ openPopup FALHOU:", err);
      console.log("🔄 USANDO FALLBACK...");

      // Fallback: abrir como janela
      chrome.windows
        .create({
          url: chrome.runtime.getURL("popup.html"),
          type: "popup",
          width: 400,
          height: 500,
          focused: true,
        })
        .then((window) => {
          console.log("✅ POPUP ABERTO COMO JANELA");

          // Salvar texto no storage
          chrome.storage.local.set({ popupText: text }).then(() => {
            console.log("✅ TEXTO SALVO NO STORAGE (FALLBACK)");
          });
        });
    });
}

chrome.commands.onCommand.addListener((command) => {
  console.log("⌨️ COMANDO RECEBIDO:", command);

  if (command === "log-selection") {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      console.log("📋 ABAS ENCONTRADAS:", tabs);

      if (tabs[0]?.id) {
        console.log("📤 SOLICITANDO TEXTO DA ABA:", tabs[0].id);

        chrome.tabs.sendMessage(
          tabs[0].id,
          {
            action: "get-selected-text",
          },
          (response) => {
            console.log("📝 RESPOSTA DO CONTENT SCRIPT:", response);

            let selectedText = "";
            if (
              response &&
              typeof response === "object" &&
              response.text !== undefined
            ) {
              selectedText = response.text;
              console.log("✅ TEXTO DO CONTENT SCRIPT:", selectedText);

              // Copiar para clipboard da página ativa
              copyToClipboard(tabs[0].id, selectedText);
              openPopupWithText(selectedText);
            } else {
              // FALLBACK: Executar script diretamente
              console.log("⚠️ Resposta inválida, usando fallback...");
              chrome.scripting
                .executeScript({
                  target: { tabId: tabs[0].id },
                  function: getSelectedTextAndCopy,
                })
                .then((results) => {
                  const fallbackText = results[0]?.result || "";
                  console.log("🎯 TEXTO VIA FALLBACK:", fallbackText);

                  openPopupWithText(fallbackText);
                })
                .catch((err) => {
                  console.log("❌ Fallback falhou:", err);
                  openPopupWithText("");
                });
            }
          }
        );
      } else {
        console.log("❌ NENHUMA ABA ATIVA");
        openPopupWithText("");
      }
    });
  }
});

// 🔥 FUNÇÃO PARA COPIAR PARA CLIPBOARD (executada na página)
function copyToClipboard(tabId, text) {
  if (!text) return;

  chrome.scripting.executeScript({
    target: { tabId: tabId },
    function: (textToCopy) => {
      navigator.clipboard
        .writeText(textToCopy)
        .then(() => console.log("✅ Copiado para clipboard:", textToCopy))
        .catch((err) => console.log("❌ Erro ao copiar:", err));
    },
    args: [text],
  });
}

// 🔥 FUNÇÃO PARA FALLBACK (executada na página)
function getSelectedTextAndCopy() {
  const selectedText = window.getSelection().toString().trim();

  // Copiar para clipboard diretamente na página
  if (selectedText) {
    navigator.clipboard
      .writeText(selectedText)
      .then(() =>
        console.log("✅ Copiado para clipboard (fallback):", selectedText)
      )
      .catch((err) => console.log("❌ Erro ao copiar (fallback):", err));
  }

  return selectedText;
}
