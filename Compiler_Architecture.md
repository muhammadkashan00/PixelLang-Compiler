# PixelLang Compiler Architecture

## 1. System Overview
The PixelLang Compiler is built using a modern, multi-phase compiler pipeline architecture in TypeScript. It takes source code written in the PixelLang syntax and translates it into an optimized Intermediate Representation (IR) before finally interpreting/generating graphics using the HTML5 Canvas API.

The pipeline comprises six distinct phases, reflecting classical compiler construction principles.

## 2. Phase Breakdown

### Phase 1: Lexical Analysis (Scanner/Lexer)
**Component:** `lexer.ts`
The Lexer takes raw source code strings and tokenizes them using Regular Expressions. 
- It ignores whitespace and single-line comments.
- It identifies keywords (`canvas`, `color`, `loop`), identifiers, numeric literals, and punctuation (`(`, `)`, `,`, `=`).
- Each generated `Token` object carries metadata including its value, token type, and source position (line and column numbers) for error reporting.

### Phase 2: Syntax Analysis (Parser)
**Component:** `parser.ts`
The Parser consumes the token stream and constructs an Abstract Syntax Tree (AST) using a **Recursive Descent** parsing strategy.
- It enforces the context-free grammar of PixelLang.
- It handles operator precedence for arithmetic expressions (e.g., ensuring `*` binds tighter than `+`).
- It validates basic syntactic rules, ensuring that a `Program` starts with a `CanvasStmt` and that loops terminate with the `end` keyword.

### Phase 3: Semantic Analysis
**Component:** `semantic.ts`
The Semantic Analyzer performs a pass over the AST to enforce meaning and validity.
- **Symbol Table Management:** It maintains a dictionary of defined variables and their types/values to ensure variables aren't used before they are assigned.
- **Type Checking:** Ensures drawing primitives only accept valid colors (either RGB tuples or predefined color references).
- **Boundary Validation:** When arithmetic expressions can be folded at compile time, it verifies that canvas boundaries are respected (e.g., preventing drawing at X=100 on a 32x32 canvas).

### Phase 4: Intermediate Code Generation
**Component:** `ir.ts`
The IR Generator visits the validated AST nodes and linearizes the hierarchical tree into a sequence of **Three-Address Code (TAC)** instructions.
- All composite expressions and arguments are broken down into temporary variables (`t0`, `t1`, etc.).
- Complex nested expressions are unrolled into flat `ASSIGN` and `BINOP` instructions.
- Operations map directly to `CALL` instructions with explicit temporary arguments (e.g., `CALL draw_rect, t1, t2, t3, t4, t5`).

### Phase 5: Basic Optimization
**Component:** `optimizer.ts`
The Optimizer applies multiple passes over the generated TAC array to improve performance before execution.
- **Constant Folding:** Scans `BINOP` instructions. If both operands are known numeric literals, it performs the arithmetic at compile-time and converts the instruction into a simple `ASSIGN`.
- **Dead Code Elimination:** Scans the read-usage of all generated temporaries. If a temporary is defined but never read by a subsequent instruction, the assignment is stripped out of the IR stream.

### Phase 6: Code Generation / Execution
**Component:** `interpreter.ts`
Rather than generating machine code (e.g., x86/ARM), the backend of this compiler functions as a Virtual Machine / Interpreter targeting the Web Browser environment.
- It maintains an execution environment state (loop contexts, color mappings, standard variables).
- It executes the AST or optimized IR sequentially.
- It generates Canvas API commands (`fillRect`) to physically render the requested pixels onto the HTML5 `<canvas>` element in the frontend UI.

## 3. Tooling and IDE Integration
The compiler is deeply integrated into a React/Vite-based IDE visualizer.
- **Live Preview:** Code executes in real-time, instantly reflecting visual changes.
- **AST Explorer:** A graphical module renders the recursive Abstract Syntax Tree into an interactive SVG diagram.
- **IR & Optimization Viewer:** Displays the underlying TAC and highlights exactly which instructions were optimized by the Constant Folder and Dead Code Eliminator.
