# Style Guide

Every piece of code written by you or anyone else will (and should) most likely be read by multiple people. As such, we need a codebase that follows a uniform style, is clean, well documented and is easily comprehensible to anyone.

To achieve this, please abide by the following rules and guidelines.

Feel free to suggest any changes or additions!

### Table of Contents

1. [General Hints](#general-hints)
2. [Code Formatting](#code-formatting)
3. [Naming conventions](#naming-conventions)
4. [Variable declaration and typing](#variable-declaration-and-typing)
5. [Functions](#function-and-method-declaration)
6. [Comments](#comments)
7. [Documentation](#documentation)
8. [Supporting Technologies](#supporting-technologies)

## General Hints

Always keep in mind: The next person reading your code will not know what you were thinking when you wrote it.

So, generally:

-   **Be verbose:**

    -   Make everything painfully obvious. (Even if your code already seems obvious _as you are writing it_).
    -   Rather have a few too many comments/LOC than too few.

-   **Do not write 'smart' code:**
    -   Code comprehensibility is far more important than finding awesome niche ways of solving a problem.

## Code Formatting

Most of this should be enforced automatically using [Prettier](https://prettier.io/).

### Semicolons

Always use a semicolon to explicitly terminate a line of code.
This is technically optional in JS/TS, but good practice.

Always use a semicolon to terminate a line of code.
(These are technically optional, but it is good practice
to explicitly write them out.)

**Good**:

```ts
let name: string = "John";
let age: number = 30;
```

**Bad**:

```ts
let name: string = "John";
let age: number = 30;
```

### Indentation and Nesting

We use 4 spaces for indentation.
The maximum allowed nesting/indentation level is 4.

```ts
// Good
function foo() {
    for (;;) {
        // Nested 1 deep
        while (true) {
            // Nested 2 deep
            // Do stuff
            if (true) {
                // Nested 3 deep
                // Do stuff ...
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

Format blocks (this also applies to functions/methods) as follows:

-   Opening curly brace of any block on _same line_, eg:

```ts
if (x < 3) {
    x += 3;
}
```

-   For `if-else` statements, put `else` on same line as closing curly brace of previous block.

```ts
if (foo) {
    bar();
} else {
    baz();
}
```

## String literals

Use double quotes for string literals, or backticks for template strings. Do not use single quotes.

```ts
// Good
let foo: string = "foo";
let bar: string = `${foo} bar`;

// Bad
let baz: string = "baz";
```

### Maximum line width

A line must have a maximum width of 80 columns.

## Naming Conventions

### Descriptive Names

-   Use clear and descriptive names for functions and variables
-   No obscure abbreviations or shortcuts
-   _However_: Do not encode type information in a variables name.
    Typescript already does this for us!

### Cases

Use the different cases as follows:

| Case           | Use for                                   |
| -------------- | ----------------------------------------- |
| UpperCamelCase | classes, interfaces, types, enums         |
| lowerCamelCase | variables, parameters, functions, methods |
| CONSTANT_CASE  | global constant values, enum values       |

## Variable declaration and typing

-   _Never_ use the `var` keyword
-   Explicitly type _every_ variable
-   _Never_ use the `any` type
-   Do not rely on type inference
-   Do not declare multiple variables on a single line

**Good**:

```ts
let greetings: string = "Hallo Buchfunk!";
let year: number = 2024;
let eins: number = 1;
let zwei: number = 2;
```

**Bad**:

```ts
var greetings = "Hallo Buchfunk!";
let year: any = 2024;

let eins: number = 1,
    zwei: number = 2;
```

## Function and method declaration

-   Explicitly state type of each parameter and the return value.
-   Put opening curly brace on same line as function signature
-   Avoid high count of function parameters
-   If it is an exported function / method, provide a documentation
    comment (refer to [Documentation](##Documentation))

**Good**:

```ts
function add(a: number, b: number): number {
    return a + b;
}
```

## Comments

**Generally**: Be verbose!<br> But: Avoid stating the obvious.

### Implementation comments

Use single-line comments (`//`) to describe the purpose and inner workings of a function/method/variable/line(s) of code.

_Do not_ use block comments (`/* ... */`).

### Documentation comments

Use JSDoc comments (`/** ... */`) to document the behavior of exported functions, methods and classes.

Use HTML comments (`<!-- ... -->`) to document Svelte components.

Refer to section [Documentation](##Dcoumentation) for details.

## Documentation

**Every (exported) element** (function, class, method, Svelte component to be reused elsewhere) **must have a dedicated documentation comment.**

### Methods, functions and classes in TypeScript

Use **JSDoc comments** for these elements.
<br>(Technically we use TypeDoc, but for most purposes this does not
matter and both use the same syntax.)

#### Basic syntax:

-   Every JSDoc comment starts with `/**` and ends with `*/`.
-   The first paragraph within such a comment (briefly) describes the function.
-   The `@param` tag describes the given parameter of a function.
-   The `@return` tag describes the return value.

Example:

```ts
/**
 * This is a summary of the function.
 * @param paramName Description of the parameter.
 * @returns Description of the return value.
 */
function exampleFunction(paramName: string): string {
    return paramName.toUpperCase();
}
```

A more concrete example:

```ts
/**
 * Calculates the sum of two numbers.
 * @param a - The first number.
 * @param b - The second number.
 * @returns The sum of `a` and `b`.
 */
function sum(a: number, b: number): number {
    return a + b;
}
```

#### Summary

For every function or method, **you must write a JSDoc comment** containing at least the following:

1. Brief description (first paragraph)
2. Describe parameters (`@param` tag for each parameter)
3. Describe return value (`@return` tag)

<br>Additionally, use of tags like [`@example`](https://typedoc.org/tags/example/) (for usage examples) or [`@remarks`](https://typedoc.org/tags/remarks/) (for extended descriptions) is encouraged if deemed necessary.

Check https://typedoc.org/ for further reading.

### Svelte components

In **every component**, write a HTML comment (`<-- ... -->`) containing
a `@component` tag, followed by a description of the component.

[Example](https://svelte.dev/docs/faq#how-do-i-document-my-components) of a documented Svelte component:

````html
<script>
    /** What should we call the user? */
    export let name = "world";
</script>

<!--
@component
Here's some documentation for this component.
It will show up on hover.

- You can use markdown here.
- You can also use code blocks here.
- Usage:
  ```tsx
  <main name="Arethra">
  ```
-->

<main>
    <h1>Hello, {name}</h1>
</main>
````

These comments can then be parsed by the Svelte Language Server.

Further reading: https://svelte.dev/docs/faq#how-do-i-document-my-components

## Supporting Technologies

The following tools help enforce our rules:

### Prettier

Automatic code formatter enforcing the formatting rules. Run it before trying to commit anything. Instructions on this will follow!

### ESLinter

Automatically checks and rejects code with poor style.
