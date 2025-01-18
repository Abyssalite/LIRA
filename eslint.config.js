import js from "@eslint/js";
import globals from "globals";
import tsParser from "@typescript-eslint/parser";
import eslintConfigPrettier from "eslint-config-prettier";
import eslintPluginSvelte from "eslint-plugin-svelte";
import svelteParser from "svelte-eslint-parser";
import tsEslint from "typescript-eslint";
import tsPlugin from "@typescript-eslint/eslint-plugin";
import sveltePlugin from "eslint-plugin-svelte";
import stylisticPlugin from "@stylistic/eslint-plugin";

export default tsEslint.config(
    js.configs.recommended,
    ...tsEslint.configs.recommended,
    ...eslintPluginSvelte.configs["flat/recommended"],
    eslintConfigPrettier,
    ...eslintPluginSvelte.configs["flat/prettier"],
    {
        files: ["**/*.svelte"],
        languageOptions: {
            globals: {
                ...globals.browser,
                node: true
            },
            parser: svelteParser,
            parserOptions: {
                parser: tsParser,
                project: "./tsconfig.json",
                extraFileExtensions: [".svelte"],
                project: true,
                tsconfigRootDir: "__dirname"
            }
        },
        plugins: {
            "@typescript-eslint": tsPlugin,
            svelte: sveltePlugin,
            "@stylistic": stylisticPlugin
        },
        rules: {
            "no-console": 1,
            "no-var": 2,
            "@stylistic/indent": ["error", 4],
            "@stylistic/comma-spacing": ["error", { before: false, after: true }],
            "@typescript-eslint/no-explicit-any": 2,
            "@typescript-eslint/naming-convention": 1,
            "@stylistic/brace-style": 2,
            "no-redeclare": "off",
            "@typescript-eslint/prefer-for-of": 2,
            yoda: 2,
            "@stylistic/max-len": [2, 100],
            "max-depth": [2, 4],
            "@stylistic/semi": [2, "always"],
            // "promise/prefer-await-to-then": "error",
            "@typescript-eslint/no-unsafe-call": "warn",
            "@typescript-eslint/no-unsafe-argument": "warn",
            "@typescript-eslint/no-unsafe-return": "warn",
            "@typescript-eslint/no-unsafe-member-access": "warn",
            "@typescript-eslint/no-unsafe-assignment": "warn",
            "@typescript-eslint/unbound-method": "warn"
        }
    },
    {
        ignores: [
            ".DS_Store",
            "node_modules/",
            "build/",
            "dist/",
            ".svelte-kit/",
            "package*",
            ".env",
            ".env.*",
            "!.env.example",
            "eslint.config.js",
            "*.config.js",
            "*.config.ts",
            ".gitlab/*",
            "server/server.mjs",
            "vosk/*",
            "src/routes/api/v1/comparator/test.ts",
            "pnpm-lock.yaml",
            "package-lock.json",
            "yarn.lock",
            "src/routes/[project_name]/[audio_id]/+page.server.ts",
            "src/lib/environment.ts",
            "docs/index.html",
            "genDocs/*.js",
            "Projektsteckbrief.md",
            "Projektposter.pdf",
            "sprint3-erfasste-zeiten.csv",
            "demo/*",
            "tests/data/*",
            "src/lib/components/ui/shadcn-plugin/*"
        ]
    }
);
