# PixelLang Language Reference Manual

## 1. Introduction
PixelLang is a domain-specific, mini-programming language designed specifically for generating 2D pixel art on a grid-based canvas. The language provides simple, intuitive abstractions for defining colors, drawing primitives (pixels and rectangles), and looping constructs to create complex repeating patterns.

## 2. Lexical Elements

### 2.1 Keywords
The following words are reserved in PixelLang and cannot be used as variable identifiers:
- `canvas`
- `color`
- `draw_pixel`
- `draw_rect`
- `loop`
- `times`
- `end`

### 2.2 Identifiers
Identifiers are used for naming variables (such as colors or loop counters). An identifier must start with an alphabetic character and may be followed by any number of alphanumeric characters or underscores. 
*Example: `red`, `bg_color`, `x1`*

### 2.3 Numbers
Numbers in PixelLang are strictly positive or zero integers. Floating point numbers and negative numbers are not supported in the standard grammar.
*Example: `0`, `32`, `255`*

### 2.4 Operators and Punctuation
- Arithmetic Operators: `+` (addition), `-` (subtraction), `*` (multiplication), `/` (division)
- Assignment: `=`
- Parentheses: `(` , `)` (Used exclusively for RGB color tuples)
- Comma: `,` (Used to separate arguments)

### 2.5 Comments
Single-line comments are supported and begin with `//`. Anything following `//` on the same line is ignored by the lexer.
*Example: `// This is a comment`*

---

## 3. Syntax and Statements

A PixelLang program consists of a sequence of statements. The program must explicitly initialize the canvas before any drawing commands can be executed.

### 3.1 Canvas Initialization
**Syntax:** `canvas <width> <height>`
Defines the dimensions of the pixel art grid. This must be the very first statement in a PixelLang program (excluding comments/blank lines).
*Example: `canvas 32 32`*

### 3.2 Color Definition
**Syntax:** `color <identifier> = (<R>, <G>, <B>)`
Defines a custom named color using RGB values. `R`, `G`, and `B` must be integers between `0` and `255`.
*Example: `color skyBlue = (135, 206, 235)`*

### 3.3 Variable Assignment
**Syntax:** `<identifier> = <expression>`
Assigns the result of an arithmetic expression to a variable.
*Example: `x = 10 + 5`*

### 3.4 Drawing Primitives
**Draw Pixel:**
**Syntax:** `draw_pixel <X>, <Y>, <color_identifier>`
Fills a single pixel at the specified `(X, Y)` coordinate with the specified color.
*Example: `draw_pixel 16, 16, red`*

**Draw Rectangle:**
**Syntax:** `draw_rect <X>, <Y>, <W>, <H>, <color_identifier>`
Fills a rectangular region starting at `(X, Y)` with width `W` and height `H` using the specified color.
*Example: `draw_rect 0, 24, 32, 8, green`*

### 3.5 Control Flow (Loops)
**Syntax:**
```text
loop <expression> times
    <statements>
end
```
Executes the block of statements inside the loop exactly `<expression>` times. Loops can be nested inside one another. Variable environments are inherited by the loop scope.
*Example:*
```text
y = 0
loop 4 times
  draw_pixel 5, y, black
  y = y + 2
end
```

---

## 4. Expressions
PixelLang supports basic arithmetic expressions evaluated according to standard operator precedence (Multiplication/Division before Addition/Subtraction). Expressions can consist of:
- Integer literals
- Identifiers (variables)
- Binary operations (`+`, `-`, `*`, `/`)

## 5. Scope and Environment
Variables in PixelLang are globally scoped once declared. If a variable is redefined, its value is overwritten. The semantic analyzer ensures that variables are initialized before they are read, and that coordinates do not fall out of the declared canvas bounds at compile time where constants are known.
