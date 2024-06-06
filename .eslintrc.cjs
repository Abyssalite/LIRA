/** @type { import("eslint").Linter.Config } */
module.exports = {
    root: true,
    extends: [
        "eslint:recommended",
        "plugin:@typescript-eslint/recommended",
        "plugin:svelte/recommended",
        "prettier"
    ],
    parser: "@typescript-eslint/parser",
    plugins: ["@typescript-eslint", "promise", "@stylistic", "@stylistic/ts"],
    parserOptions: {
        sourceType: "module",
        ecmaVersion: 2020,
        extraFileExtensions: [".svelte"]
    },
    env: {
        browser: true,
        es2017: true,
        node: true
    },
    overrides: [
        {
            files: ["*.svelte"],
            parser: "svelte-eslint-parser",
            parserOptions: {
                parser: "@typescript-eslint/parser"
            }
        }
    ],
    rules: {
        "no-console": 1, // disables Console
        "no-var": 2, // disallows var
        "@stylistic/ts/indent": ["error", 4], // forces indent of 4 whitespaces
        "@stylistic/ts/comma-spacing": [
            "error",
            { before: false, after: true }
        ], // space after comma
        "@typescript-eslint/no-explicit-any": 2, // disallows the any type
        // enforces the naming convention from the guide
        "@typescript-eslint/naming-convention": 1,
        "@stylistic/ts/brace-style": 2, // enforces the brace style in functions
        // allows to redeclarate a variable in an other scope
        "no-redeclare": "off",
        "@typescript-eslint/prefer-for-of": 2,
        "@stylistic/ts/quotes": [2, "double", { allowTemplateLiterals: true }],
        "yoda": 2,
        "@stylistic/max-len": [2, 80],
        "max-depth": [2, 4],
        "@stylistic/ts/semi": [2, "always"]
        // "@typescript-eslint/no-unsafe-call": 2
        // "@typescript-eslint/no-unsafe-argument": 2
    }
};
