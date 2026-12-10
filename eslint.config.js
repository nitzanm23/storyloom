/**
 * StoryLoom: ESLint config.
 *
 * Recommended JavaScript and TypeScript rules, the rules of React hooks, accessibility rules for
 * the JSX (eslint-plugin-jsx-a11y-x, the ESLint community's maintained edition of jsx-a11y, which
 * supports ESLint 10), and Prettier handling formatting.
 */

import js from "@eslint/js";
import tseslint from "typescript-eslint";
import reactHooks from "eslint-plugin-react-hooks";
import jsxA11y from "eslint-plugin-jsx-a11y-x";
import globals from "globals";
import prettier from "eslint-config-prettier";

export default tseslint.config(
  { ignores: ["dist/**", "node_modules/**", "public/**", "dev-dist/**"] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ["**/*.{ts,tsx,js,mjs}"],
    // Node globals for tests, scripts, and config files. Browser globals only for the app (src/)
    languageOptions: { globals: globals.node },
    rules: {
      "@typescript-eslint/no-unused-vars": [
        "error",
        { argsIgnorePattern: "^_", varsIgnorePattern: "^_" },
      ],
    },
  },
  {
    files: ["src/**/*.{ts,tsx}", "tests/**/*.{ts,tsx}"],
    languageOptions: { globals: globals.browser },
  },
  reactHooks.configs.flat.recommended,
  { files: ["src/**/*.tsx"], ...jsxA11y.configs.recommended },
  prettier,
);
