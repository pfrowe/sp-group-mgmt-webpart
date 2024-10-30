import i18n from "i18next";
import LanguageDetector from "i18next-browser-languagedetector";
import { initReactI18next } from "react-i18next";
import enUS from "./loc/en-US";
import jpJP from "./loc/jp-JP";

const FALLBACK_LOCALE = "en-US";

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    debug: true,
    defaultNS: "translation",
    fallbackLng: FALLBACK_LOCALE,
    interpolation: { escapeValue: false, formatSeparator: "," }, 
    keySeparator: ".",
    ns: ["translation"],
    react: {
      bindI18n: "languageChanged loaded",
      bindI18nStore: "added removed",
      nsMode: "default",
      useSuspense: false
    },
    resources: {
      "en-US": enUS,
      "jp-JP": jpJP
    }
  });

export default i18n;