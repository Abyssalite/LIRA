# Style Guide Notes

This is NOT the style guide, just some notes from along the way...

[Issue #78: RESEARCH | StyleGuide Workshop
](https://gitlab.dit.htwk-leipzig.de/projekt-2024-b-buchfunk/buchfunk/-/issues/78)

Sources:

-   TypeScript Style Guide: https://basarat.gitbook.io/typescript/styleguide#interface
-   TypeScript Style Guide: https://ts.dev/style/#syntax
-   Svelte component documentation: https://svelte.dev/docs/svelte-components
-   tsdoc: https://tsdoc.org/
-   jsdoc: https://jsdoc.app/
-   TypeDoc: https://typedoc.org/
-   ESLint: https://eslint.org/
-   Prettier (code formatter): https://prettier.io/
-   Documentation for Svelte compoments: https://svelte.dev/docs/faq#how-do-i-document-my-components

## TODO

-   Svelte component documentation
    -   Read this: https://svelte.dev/docs/faq#how-do-i-document-my-components
-   JSDoc/TSDoc
    -   which tags are important / do we use?
    -   doc comments _everywhere_ or only on exported elements?
-   Rework, complete stuff below
-   Compile everything to a nice style guide in a presentable markdown format, to be read and understood by everyone
-   Encourage others to present potential amendments and additions to the style guide, especially the backend / frontend leads

## General Rules

### Misc

-   never use the `var` keyword!

### Keep it simple

Do not write 'smart' code.
Code comprehensibility is far more important than reducing lines of code at all cost or finding obscure ways of solving a problem, no matter how awesome they seem.
If a few seemingly superfluous lines of code make a piece of code more readable, leave them in.

### Whitespace

_Should be automated!_ Maybe omit this (and some other points) in style guide?

Use a single space between before/after operators.

```ts
let c = a + b;
```

and not

```ts
let c = a + b;
```

### Which case for which use? (provide example)

| case           | use                                                                |
| -------------- | ------------------------------------------------------------------ |
| UpperCamelCase | class / interface / type / enum / decorator / type / parameters    |
| lowerCamelCase | variable / parameter / function / method / property / module alias |
| CONSTANT_CASE  | global constant values, including enum values                      |

### Line-terminating semicolon

Always use a semicolon to terminate a line of code.
(These are technically optional, but it is good practice
to explicitly write them out.)

**Do**:

```ts
let name: string = "John";
let age: number = 30;
```

_Do not_:

```ts
let name: string = "John";
let age: number = 30;
```

### Naming

-   **Descriptive:**
    -   No obscure abbreviations.
    -   BUT: No type information in variable name.

### Typing

Explicitly type _every_ variable. _Never_ use the `any` type.

### Identation and Nesting

-   opening curly brace of any block on _same line_, eg:

```ts
if (x < 3) {
    x += 3;
}
```

and not

```ts
if (x < 3) {
    x += 3;
}
```

neither

```ts
if (x < 3) {
    x += 3;
}
```

-   ** 4 spaces for identation **
-   Keep levels of nesting/identation reasonable (approx. max 4)

### Comments

-   **_Generally_: Be as verbose as possible.**
-   Implementation comments: `//` (or `/* ... */`)
    -   Restrict ourselves to `//` for implementation comments?
    -   Use these whenever behaviour of line(s) of code is not immediately obvious.
-   Documentation comments: `/** ... */` (TypeDoc?)
    -   see _Documentation_ section

### Documentation

-   EVERY (exported?) function/class has to be documented (JSDoc comment)
-   use common sense: generally, be as verbose as possible
-   Documentation (TypeDoc? for functions/classes, HTML comments for Svelte components (used by Svelte language server)) guide to follow (syntax, important tags etc)

### Classes

-   use `private` keyword for private members, NEVER `#` (provide example here)

### Functions / Methods

**DO**:

-   explicitly state type of each parameter and the return value
-   put opening curly brace on same line as function signature
-   avoid high count of function parameters
-   if its an exported function, provide the doc comment!

A good example:

```ts
/**
 * Calculates the square root of a number.
 *
 * @param x the number to calculate the root of.
 * @returns the square root if `x` is non-negative or `NaN` if `x` is negative.
 */
export function sqrt(x: number): number {
    return Math.sqrt(x);
}
```

## Technologies

Plan is to use a set of tools enforce as many of the above demands automatically.

-   ESLint: enforces code style, rejects violations
-   Prettier: automatic code formatter
-   **typedoc**/ tsdoc / jsdoc: tool for documentation generation (**which one to choose?**)
    -   will use TypeDoc (https://typedoc.org/) most likely, seems like best, most complete option for TypeScript code bases

### ESLint rules:

There Rules are applied to the project
Error meaning you can't commit to certain brances with this with this in your code

Throws Error: - no-var: 2

```ts
// Good
let question: string = "What is the answer to everything?";
const answer: number = 42;

// Bad
var awaitAnswerYears: number = 7500000;
```

    - @typescript-eslint/comma-spacing: [error, { before: false, after: true }]

```ts
// Good
let foo: number = 1,
    bar: number = 2;

// Bad
let foo: number = 1,
    bar: number = 2;
```

    - @typescript-eslint/no-explicit-any: 2

```ts
// Good
let foo: number = 1,
    bar: number = 2;

// Bad
let foo: any = 1,
    bar: any = "content";
```

-   @typescript-eslint/brace-style: 2

```ts
// Good
if (foo) {
    bar();
} else {
    baz();
}

// Bad
if (foo) {
    bar();
} else {
    baz();
}
// or
if (foo) {
    bar();
} else {
    baz();
}
```

-   @typescript-eslint/prefer-for-of: 2

```ts
for (const x of array) {
    console.log(x);
}
```

-   quotes: [2, double, { allowTemplateLiterals: true }]

```ts
// Good
let foo: string = "foo";
let bar: string = `${foo}`;

// Bad
let baz: string = "";
```

-   yoda: 2

```ts
// Good
if (foo === "bar") {
}

// Bad
if ("bar" === foo) {
}
```

-   max-len:[2, 80]

```ts
// Good
let foo = {
    bar: "This is a bar.",
    baz: { qux: "This is a qux" },
    easier: "to read"
};

// Bad

let foo = { bar: "This is a bar.", baz: { qux: "This is a qux" }, difficult: "to read" };
```

-   max-depth: [2, {code: 80, tabWidth: 4}]

```ts
// Good
function foo() {
    for (;;) {
        // Nested 1 deep
        while (true) {
            // Nested 2 deep
            if (true) {
                // Nested 3 deep
                if (true) {
                    // Nested 4 deep
                }
            }
        }
    }
}

// Bad
function foo() {
    for (;;) {
        // Nested 1 deep
        while (true) {
            // Nested 2 deep
            if (true) {
                // Nested 3 deep
                if (true) {
                    // Nested 4 deep
                    if (true) {
                        // Nested 5 deep
                    }
                }
            }
        }
    }
}
```

-   semi: [2, always]

```ts
// Good
let myvar: string = "We are awesome";

// Bad
const otherVar: string = "But not if we do this";
```

Throws Warning:

-   no-console: 1
-   @typescript-eslint/naming-convention: 1
-   @typescript-eslint/dot-notation: 1

### Prettier

TODO: Have a look at how the formatter helps us enforce the style guide.

### Svelte

-   we use Svelte as framework

How Does Svelte Work?

A typical Svelte component consists of three parts:

-   Script: This is where the logic of the component is defined, including the state and methods.
-   Markup: This is where the HTML of the component is defined.
-   Style: This is where the CSS of the component is defined.
