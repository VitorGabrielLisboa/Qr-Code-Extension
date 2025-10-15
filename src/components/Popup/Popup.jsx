// Popup.jsx
import { QRCodeCanvas } from "qrcode.react";
import styles from "./styles.module.scss";
import { useState, useRef, useEffect } from "react";

export const Popup = () => {
  const [items, setItems] = useState([]);
  const [inputValue, setInputValue] = useState("");
  const inputRef = useRef(null);

  useEffect(() => {
    const checkStorage = () => {
      chrome.storage.local.get(["popupText"]).then((result) => {
        if (result.popupText && result.popupText !== "") {
          const newItems = result.popupText
            .split(/\r?\n/)
            .map((t) => t.trim())
            .filter((t) => t.length > 0);

          setItems((prev) => [...prev, ...newItems]);
          setInputValue("");
          chrome.storage.local.remove(["popupText"]);
        } else {
          setTimeout(checkStorage, 100);
        }
      });
    };
    checkStorage();
  }, []);

  const handlePaste = (text) => {
    const newItems = text
      .split(/\r?\n/) // quebra por linha
      .map((t) => t.trim())
      .filter((t) => t.length > 0);

    setItems((prev) => [...prev, ...newItems]);
    setInputValue("");
  };

  // Pressionar Enter adiciona as linhas
  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault(); // evita nova linha
      handlePaste(inputValue);
    }
  };

  const handleRemove = (index) => {
    setItems((prev) => prev.filter((_, i) => i !== index));
  };

  return (
    <div className={styles.popup}>
      <h2>QR Generator</h2>

      <div className={styles.inputList}>
        <textarea
          placeholder="Digite seu Texto"
          autoComplete="off"
          ref={inputRef}
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={handleKeyDown}
          className={styles.textarea}
        />

        <div className={styles.itemList}>
          {items.map((item, index) => (
            <div key={index} className={styles.itemRow}>
              <span>{item}</span>
              <span
                className={styles.deleteIcon}
                onClick={() => handleRemove(index)}
              >
                ✖
              </span>
            </div>
          ))}
        </div>
        {/* {items.length > 0 && <p className={styles.linesCount}>Total de linhas: {items.length}</p>} */}
      </div>

      {items.length > 0 && (
        <div className={styles.qrWrapper}>
          <QRCodeCanvas
            value={items.join("\n")}
            size={180}
            bgColor="#1f1f23"
            fgColor="#85808d"
          />
        </div>
      )}
    </div>
  );
};
