import typescriptEslint from "@typescript-eslint/eslint-plugin";
import promise from "eslint-plugin-promise";
import stylistic from "@stylistic/eslint-plugin";
import stylisticTs from "@stylistic/eslint-plugin-ts";
import globals from "globals";
import tsParser from "@typescript-eslint/parser";
import parser from "svelte-eslint-parser";
import path from "node:path";
import { fileURLToPath } from "node:url";
import js from "@eslint/js";
import { FlatCompat } from "@eslint/eslintrc";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const compat = new FlatCompat({
    baseDirectory: __dirname,
    recommendedConfig: js.configs.recommended,
    allConfig: js.configs.all
});

export default [
    {
        ignores: [
            "**/.DS_Store",
            "**/node_modules/",
            "**/build/",
            "**/dist/",
            "**/.svelte-kit/",
            "package*",
            "**/.env",
            "**/.env.*",
            "!**/.env.example",
            "**/.eslintrc.cjs",
            "**/*.config.js",
            "**/*.config.ts",
            ".gitlab/*",
            "server/server.mjs",
            "vosk/*",
            "src/routes/api/v1/comparator/test.ts",
            "**/pnpm-lock.yaml",
            "**/package-lock.json",
            "**/yarn.lock",
            "src/routes/[project_name]/[audio_id]/+page.server.ts",
            "src/lib/environment.ts",
            "docs/index.html",
            "genDocs/*.js",
            "**/Projektsteckbrief.md",
            "**/Projektposter.pdf",
            "**/sprint3-erfasste-zeiten.csv",
            "demo/*",
            "tests/data/*",
            "src/lib/components/ui/shadcn-plugin/*",
            "eslint.config.mjs"
        ]
    },
    ...compat.extends(
        "eslint:recommended",
        "plugin:@typescript-eslint/recommended-type-checked",
        "plugin:@typescript-eslint/stylistic-type-checked",
        "plugin:svelte/recommended",
        "prettier"
    ),
    {
        plugins: {
            "@typescript-eslint": typescriptEslint,
            promise,
            "@stylistic": stylistic,
            "@stylistic/ts": stylisticTs
        },

        languageOptions: {
            globals: {
                ...globals.browser,
                ...globals.node
            },

            parser: tsParser,
            ecmaVersion: 2020,
            sourceType: "module",

            parserOptions: {
                extraFileExtensions: [".svelte"],
                tsconfigRootDir:
                    __dirname,
                project: true
            }
        },

        rules: {
            "complex-rule": "off",
            "no-console": 1,
            "no-var": 2,
            "@stylistic/ts/indent": ["error", 4],

            "@stylistic/ts/comma-spacing": [
                "error",
                {
                    before: false,
                    after: true
                }
            ],

            "@typescript-eslint/no-explicit-any": 2,
            "@typescript-eslint/naming-convention": 1,
            "@stylistic/ts/brace-style": 2,
            "no-redeclare": "off",
            "@typescript-eslint/prefer-for-of": 2,
            yoda: 2,
            "@stylistic/max-len": [2, 100],
            "max-depth": [2, 4],
            "@stylistic/ts/semi": [2, "always"],
            "promise/prefer-await-to-then": "error",
            "@typescript-eslint/no-unsafe-call": "warn",
            "@typescript-eslint/no-unsafe-argument": "warn",
            "@typescript-eslint/no-unsafe-return": "warn",
            "@typescript-eslint/no-unsafe-member-access": "warn",
            "@typescript-eslint/no-unsafe-assignment": "warn",
            "@typescript-eslint/unbound-method": "warn",
            "svelte/no-inner-declarations": "off"
        }
    },
    {
        files: ["**/*.svelte", "**/*.ts"],

        languageOptions: {
            parser: parser,
            ecmaVersion: 5,
            sourceType: "script",

            parserOptions: {
                parser: "@typescript-eslint/parser"
            }
        }
    },
    {
        files: ["**/*.ts"],

        languageOptions: {
            parser: tsParser
        },

        rules: {}
    }
];
