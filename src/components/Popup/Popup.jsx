// Popup.jsx
import { QRCodeCanvas } from "qrcode.react";
import styles from "./styles.module.scss";
import { useState, useRef, useEffect } from "react";

export const Popup = () => {
  const [text, setText] = useState("");
  const inputRef = useRef(null);

  useEffect(() => {
    const checkStorage = () => {
      chrome.storage.local.get(["popupText"]).then((result) => {
        if (
          result.popupText &&
          result.popupText !== "" &&
          result.popupText !== text
        ) {
          setText(result.popupText);

          if (inputRef.current) {
            inputRef.current.value = result.popupText;
            inputRef.current.focus();
            inputRef.current.select();
          }

          chrome.storage.local.remove(["popupText"]);
        } else {
          setTimeout(checkStorage, 100);
        }
      });
    };

    checkStorage();
  }, [text]);

  return (
    <div className={styles.popup}>
      <h2>QR Generator</h2>

      <input
        type="text"
        placeholder="Digite o conteúdo"
        autoComplete="off"
        ref={inputRef}
        value={text}
        onChange={(e) => setText(e.target.value)}
      />

      {text && text.length > 0 ? (
        <div>
          <QRCodeCanvas
            value={text}
            size={180}
            bgColor="#1f1f23"
            fgColor="#85808d"
          />
        </div>
      ) : null}
    </div>
  );
};
