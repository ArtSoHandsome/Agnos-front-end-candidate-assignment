"use client";

import React, { useState } from "react";

interface LanguageToggleProps {
  locale: "en" | "th";
  onChangeLanguage: (newLocale: "en" | "th") => void;
  setIsAnimating: (animating: boolean) => void;
}

export default function LanguageToggle({ locale, onChangeLanguage, setIsAnimating }: LanguageToggleProps) {
  const isTh = locale === "th";

  const handleToggle = () => {
    const nextLocale = isTh ? "en" : "th";
    
    setIsAnimating(true); // สั่งหน้าหลักให้เริ่มเฟดออกก่อน
    
    // หน่วงเวลา 150ms ให้เฟดออกสมูท ๆ แล้วค่อยสลับข้อความและสั่งเฟดเข้า
    setTimeout(() => {
      onChangeLanguage(nextLocale);
      setIsAnimating(false);
    }, 150);
  };

  return (
    <div className="flex items-center gap-3">
      <span className={`text-xs font-bold tracking-wider transition-colors duration-250 ${!isTh ? "text-blue-600" : "text-gray-400"}`}>
        ENGLISH
      </span>

      <button
        type="button"
        onClick={handleToggle}
        className="w-14 h-7 bg-gray-200 rounded-full p-1 border border-gray-300 relative cursor-pointer focus:outline-none transition-colors duration-300"
      >
        <div
          className={`w-5 h-5 bg-blue-600 rounded-full shadow-md transform transition-transform duration-300 flex items-center justify-center text-[10px] font-black text-white ${
            isTh ? "translate-x-7" : "translate-x-0"
          }`}
        >
          {locale.toUpperCase()}
        </div>
      </button>

      <span className={`text-xs font-bold tracking-wider transition-colors duration-250 ${isTh ? "text-blue-600" : "text-gray-400"}`}>
        ภาษาไทย
      </span>
    </div>
  );
}