"use client";

import { useEffect, useState } from "react";

let showToastFn = () => {};

export function showToast(msg) {
  showToastFn(msg);
}

export default function Toast() {
  const [message, setMessage] = useState("");
  const [visible, setVisible]  = useState(false);

  useEffect(() => {
    showToastFn = (msg) => {
      setMessage(msg);
      setVisible(true);
      setTimeout(() => setVisible(false), 2800);
    };
  }, []);

  return (
    <div
      className={`fixed bottom-8 left-1/2 -translate-x-1/2 bg-ink text-white
                  px-8 py-3.5 rounded-full text-sm font-normal z-[9999]
                  shadow-xl transition-opacity duration-400
                  ${visible ? "opacity-100" : "opacity-0 pointer-events-none"}`}
    >
      {message}
    </div>
  );
}
