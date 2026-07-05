// frontend/src/components/LanguageSwitcher.jsx
import React, { useState, useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { ChevronDown } from "lucide-react";

// Import flag images
import vnFlag from "../assets/flags/vi.jpg";
import gbFlag from "../assets/flags/en.jpg";

const languages = [
  { code: "vi", name: "Tiếng Việt", flag: vnFlag },
  { code: "en", name: "English", flag: gbFlag },
];

const LanguageSwitcher = () => {
  const { i18n } = useTranslation();
  const [isOpen, setIsOpen] = useState(false); // State to control dropdown visibility
  const dropdownRef = useRef(null); // Ref to detect clicks outside

  const currentLanguageCode = (
    i18n.resolvedLanguage ||
    i18n.language ||
    "vi"
  ).split("-")[0];
  const currentLanguage =
    languages.find((lang) => lang.code === currentLanguageCode) ||
    languages[0]; // Default to Vietnamese if not found

  const changeLanguage = (lng) => {
    i18n.changeLanguage(lng);
    setIsOpen(false); // Close dropdown after selection
  };

  // Effect to handle clicks outside the dropdown
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    // Add event listener when dropdown is open
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    } else {
      // Remove event listener when dropdown is closed
      document.removeEventListener("mousedown", handleClickOutside);
    }
    // Cleanup function to remove listener on unmount
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  return (
    <div className="language-dropdown" ref={dropdownRef}>
      {/* Button to show current language and toggle dropdown */}
      <button className="dropdown-toggle" onClick={() => setIsOpen(!isOpen)}>
        <img
          src={currentLanguage.flag}
          alt={currentLanguage.name}
          className="flag-icon"
        />
        <ChevronDown
          size={16}
          className={`dropdown-arrow ${isOpen ? "open" : ""} `}
        />
      </button>

      {/* Dropdown menu - shown only if isOpen is true */}
      {isOpen && (
        <ul className="dropdown-menu">
          {languages.map((lang) => (
            <li key={lang.code}>
              <button
                onClick={() => changeLanguage(lang.code)}
                className={currentLanguageCode === lang.code ? "active" : ""}
              >
                <img src={lang.flag} alt={lang.name} className="flag-icon" />
                <span>{lang.name}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default LanguageSwitcher;
