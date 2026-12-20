import js from "@eslint/js";
import { defineConfig, globalIgnores } from "eslint/config";
import globals from "globals";
import reactHooks from "eslint-plugin-react-hooks";
import tseslint from "typescript-eslint";

export default defineConfig([
  globalIgnores(["dist/**", "node_modules/**", ".netlify/**", "test-results/**", "*.js"]),
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ["web/src/**/*.{ts,tsx}"],
    languageOptions: {
      globals: globals.browser,
    },
    plugins: {
      "react-hooks": reactHooks,
    },
    rules: reactHooks.configs.recommended.rules,
  },
  {
    files: [
      "netlify/functions/**/*.ts",
      "server/**/*.ts",
      "scripts/**/*.ts",
      "tests/**/*.ts",
      "*.config.ts",
    ],
    languageOptions: {
      globals: globals.node,
    },
  },
]);
