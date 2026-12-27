import bn from "./bn.json";

const KEY = "language";
export const language = localStorage.getItem(KEY) === "bn" ? "bn" : "en";
document.documentElement.lang = language;

/** Translate English text. Words in braces are filled in: t("Only {n} left", { n: 3 }) */
export const t = (text, values = {}) => {
  const translated = (language === "bn" && bn[text]) || text;
  return translated.replace(/\{(\w+)\}/g, (_, name) => values[name]);
};

export const switchLanguage = () => {
  localStorage.setItem(KEY, language === "bn" ? "en" : "bn");
  window.location.reload();
};
