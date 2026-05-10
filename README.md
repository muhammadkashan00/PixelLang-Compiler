# PixelLang — Pixel Art DSL Compiler

PixelLang is a domain-specific language designed for creating pixel art through code. This project features a full compiler pipeline and a modern, high-performance IDE.

## 🚀 Features
- **Full Pipeline**: Lexer -> Parser -> Semantic Analyzer -> Interpreter.
- **Modern IDE**: Monaco Editor integration with custom syntax highlighting.
- **Visualizations**: Interactive Token stream and Abstract Syntax Tree (AST) views.
- **Pixel Rendering**: High-performance HTML5 Canvas renderer with pixel-perfect scaling.
- **Animations**: Fluid UI transitions powered by Framer Motion.
- **Exporting**: Save your creations as PNG images.

## 📜 Grammar (CFG)
The language follows a strict context-free grammar:

```
Program     ::= Statement*
Statement   ::= CanvasStmt | ColorStmt | DrawPixelStmt | DrawRectStmt | LoopStmt | VarAssign
CanvasStmt  ::= "canvas" Number Number
ColorStmt   ::= "color" Identifier "=" "(" Number "," Number "," Number ")"
DrawPixelStmt ::= "draw_pixel" Expr "," Expr "," (Identifier | RGB)
DrawRectStmt  ::= "draw_rect" Expr "," Expr "," Expr "," Expr "," (Identifier | RGB)
LoopStmt    ::= "loop" Expr "times" Statement* "end"
VarAssign   ::= Identifier "=" Expr
Expr        ::= Term (("+" | "-") Term)*
Term        ::= Factor (("*" | "/") Factor)*
Factor      ::= Number | Identifier | "(" Expr ")"
```

## 🛠️ Compiler Phases

### 1. Lexical Analysis
The `Lexer` converts source code into a stream of tokens. It handles keywords, identifiers, numbers, and operators while tracking line and column numbers for error reporting.

### 2. Syntax Analysis
Uses a **Recursive Descent Parser** to build an AST. It implements operator precedence for arithmetic expressions (PEMDAS).

### 3. Semantic Analysis
The `SemanticAnalyzer` ensures:
- Variables are defined before use.
- Colors exist before being referenced.
- A `canvas` is declared before any draw calls.
- Scoping rules are respected.

### 4. Interpretation / Code Generation
The logic is executed to produce a list of **Render Commands**, which are then processed by the Canvas API to produce the final image.

## 💻 Tech Stack
- **Frontend**: React, TypeScript, Tailwind CSS, Framer Motion, Monaco Editor.
- **Visualization**: Custom recursive AST visualizer + D3-style Token stream.
- **Backend**: Node.js, Express (for remote compilation services).

## 🏃 How to Run

### Prerequisite
- Node.js installed

### Installation
1. Clone the repository.
2. Install frontend dependencies:
   ```bash
   npm install
   ```
3. Install backend dependencies:
   ```bash
   cd backend && npm install
   ```

### Execution
- Start the frontend: `npm run dev`
- Start the backend: `npm run server` (in the backend folder) or `npm start`

## 🎨 Example Code
```pixellang
canvas 32 32

color red = (255, 0, 0)
x = 10
y = 10

loop 5 times
  draw_pixel x, y, red
  x = x + 1
  y = y + 1
end
```
