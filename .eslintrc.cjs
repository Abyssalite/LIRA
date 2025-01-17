/** @type { import("eslint").Linter.Config } */
module.exports = {
    root: true,
    extends: [
        "eslint:recommended",
        "plugin:@typescript-eslint/recommended-type-checked",
        "plugin:@typescript-eslint/stylistic-type-checked",
        "plugin:svelte/recommended",
        "prettier"
    ],
    parser: "@typescript-eslint/parser",
    plugins: ["@typescript-eslint", "promise", "@stylistic", "@stylistic/ts"],
    parserOptions: {
        sourceType: "module",
        ecmaVersion: 2020,
        extraFileExtensions: [".svelte"],
        tsconfigRootDir: __dirname,
        project: true
    },
    env: {
        browser: true,
        es2017: true,
        node: true
    },
    overrides: [
        {
            files: ["*.svelte", "*.ts"],
            parser: "svelte-eslint-parser",
            parserOptions: {
                parser: "@typescript-eslint/parser"
            }
        },
        {
            files: ["*.ts"],
            parser: "@typescript-eslint/parser",
            rules: {}
        }
    ],
    rules: {
        "complex-rule": "off",
        "no-console": 1, // disables Console
        "no-var": 2, // disallows var
        "@stylistic/ts/indent": ["error", 4], // forces indent of 4 whitespaces
        "@stylistic/ts/comma-spacing": ["error", { before: false, after: true }], // space after comma
        "@typescript-eslint/no-explicit-any": 2, // disallows the any type
        // enforces the naming convention from the guide
        "@typescript-eslint/naming-convention": 1,
        "@stylistic/ts/brace-style": 2, // enforces the brace style in functions
        // allows to redeclarate a variable in an other scope
        "no-redeclare": "off",
        "@typescript-eslint/prefer-for-of": 2,
        // Quotation check commented out due to conflicting internal rules in prettier which cause double quotes to be changed to single quotes
        // "@stylistic/ts/quotes": [2, "double", { allowTemplateLiterals: true }],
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
        "@typescript-eslint/unbound-method": "warn"
    }
};
