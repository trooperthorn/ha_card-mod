// Flat config replacing .eslintrc.cjs (eslint 8 and typescript-eslint 7 were
// end-of-life and carried audit findings). It keeps the previous rule set:
// typescript-eslint recommended plus prettier, with the same two overrides.
// The core eslint:recommended set was not enabled before and is not now.
// typescript-eslint 8 added no-unused-expressions to recommended and changed
// the no-unused-vars caughtErrors default to "all"; both are set back to the
// typescript-eslint 7 behaviour so the upgrade changes tooling, not policy.
// The source uses `a && b()` short-circuit calls inherited from upstream.
import tseslint from "typescript-eslint";
import prettierRecommended from "eslint-plugin-prettier/recommended";
import globals from "globals";

export default tseslint.config(
  ...tseslint.configs.recommended,
  prettierRecommended,
  {
    languageOptions: {
      ecmaVersion: 2020,
      sourceType: "module",
      globals: { ...globals.browser, ...globals.es2020 },
      parserOptions: { experimentalDecorators: true },
    },
    rules: {
      "@typescript-eslint/no-explicit-any": "off",
      "@typescript-eslint/no-unused-expressions": "off",
      "@typescript-eslint/no-unused-vars": [
        "warn",
        {
          argsIgnorePattern: "^_",
          varsIgnorePattern: "^_|Patch$",
          caughtErrors: "none",
        },
      ],
    },
  },
);
