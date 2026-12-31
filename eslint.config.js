// ESLint flat config (no-build static site). Run: npx eslint "js/**/*.js" sw.js
import js from "@eslint/js";
import globals from "globals";

export default [
  js.configs.recommended,
  {
    files: ["js/**/*.js", "sw.js"],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: "module",
      globals: { ...globals.browser, ...globals.serviceworker },
    },
    rules: {
      quotes: ["error", "single"],
      semi: ["error", "always"],
    },
  },
];
