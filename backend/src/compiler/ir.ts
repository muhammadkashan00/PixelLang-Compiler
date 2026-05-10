import type { ASTNode } from "./types";

// ─── IR Instruction ──────────────────────────────────────────────────────────

export interface IRInstruction {
  op:
    | "ASSIGN"     // result = arg1
    | "BINOP"      // result = arg1 operator arg2
    | "CALL"       // CALL target, arg1, arg2, ...
    | "LOOP_START" // LOOP_START count_temp
    | "LOOP_END";  // LOOP_END
  result?: string;      // LHS temp / variable
  arg1?: string;        // RHS first operand
  arg2?: string;        // RHS second operand (BINOP)
  operator?: string;    // +  -  *  /
  callTarget?: string;  // CALL: function name (canvas / define_color / draw_pixel / draw_rect)
  callArgs?: string[];  // CALL: ordered arg temps
}

// ─── IR Generator ────────────────────────────────────────────────────────────

export class IRGenerator {
  private instrs: IRInstruction[] = [];
  private tempCount = 0;

  private newTemp(): string {
    return `t${this.tempCount++}`;
  }

  private emit(i: IRInstruction): void {
    this.instrs.push(i);
  }

  // ── Public entry ───────────────────────────────────────────────────────────

  public generate(ast: ASTNode): IRInstruction[] {
    this.instrs = [];
    this.tempCount = 0;
    if (ast.type === "Program") {
      for (const stmt of ast.body) this.genStmt(stmt);
    }
    return this.instrs;
  }

  // ── Statements ─────────────────────────────────────────────────────────────

  private genStmt(node: ASTNode): void {
    switch (node.type) {

      // canvas W H
      // ─────────────────────
      // t0 = W
      // t1 = H
      // CALL canvas, t0, t1
      case "CanvasStmt": {
        const tw = this.newTemp();
        const th = this.newTemp();
        this.emit({ op: "ASSIGN", result: tw, arg1: String(node.width) });
        this.emit({ op: "ASSIGN", result: th, arg1: String(node.height) });
        this.emit({ op: "CALL", callTarget: "canvas", callArgs: [tw, th] });
        break;
      }

      // color name = (R, G, B)
      // ─────────────────────
      // t0 = R
      // t1 = G
      // t2 = B
      // CALL define_color, name, t0, t1, t2
      case "ColorStmt": {
        const tr = this.newTemp();
        const tg = this.newTemp();
        const tb = this.newTemp();
        this.emit({ op: "ASSIGN", result: tr, arg1: String(node.value.r) });
        this.emit({ op: "ASSIGN", result: tg, arg1: String(node.value.g) });
        this.emit({ op: "ASSIGN", result: tb, arg1: String(node.value.b) });
        this.emit({
          op: "CALL",
          callTarget: "define_color",
          callArgs: [node.name, tr, tg, tb],
        });
        break;
      }

      // name = expr
      // ─────────────────────
      // <expr temps>
      // name = last_temp
      case "VarAssign": {
        const val = this.genExpr(node.value);
        this.emit({ op: "ASSIGN", result: node.name, arg1: val });
        break;
      }

      // draw_pixel X, Y, color
      // ─────────────────────
      // tx = <X expr>
      // ty = <Y expr>
      // tc = color_name | rgb temp
      // CALL draw_pixel, tx, ty, tc
      case "DrawPixelStmt": {
        const tx = this.genExpr(node.x);
        const ty = this.genExpr(node.y);
        const tc = this.genColor(node.color);
        this.emit({ op: "CALL", callTarget: "draw_pixel", callArgs: [tx, ty, tc] });
        break;
      }

      // draw_rect X, Y, W, H, color
      // ─────────────────────
      // tx ty tw th tc
      // CALL draw_rect, tx, ty, tw, th, tc
      case "DrawRectStmt": {
        const tx = this.genExpr(node.x);
        const ty = this.genExpr(node.y);
        const tw = this.genExpr(node.w);
        const th = this.genExpr(node.h);
        const tc = this.genColor(node.color);
        this.emit({ op: "CALL", callTarget: "draw_rect", callArgs: [tx, ty, tw, th, tc] });
        break;
      }

      // loop N times ... end
      // ─────────────────────
      // tcount = N
      // LOOP_START tcount
      //   body
      // LOOP_END
      case "LoopStmt": {
        const tcount = this.genExpr(node.count);
        this.emit({ op: "LOOP_START", arg1: tcount });
        for (const s of node.body) this.genStmt(s);
        this.emit({ op: "LOOP_END" });
        break;
      }
    }
  }

  // ── Expressions ────────────────────────────────────────────────────────────
  // Every expression resolves to a temp name (or identifier for variables).
  // Literals are assigned to a new temp.
  // BinaryExpr: emit temps for left/right, then BINOP.

  private genExpr(node: ASTNode): string {
    switch (node.type) {
      case "Literal": {
        const t = this.newTemp();
        this.emit({ op: "ASSIGN", result: t, arg1: String(node.value) });
        return t;
      }
      case "Identifier": {
        // Variable reference — move to a temp
        const t = this.newTemp();
        this.emit({ op: "ASSIGN", result: t, arg1: node.name });
        return t;
      }

      case "BinaryExpr": {
        const left  = this.genExpr(node.left);
        const right = this.genExpr(node.right);
        const t = this.newTemp();
        this.emit({ op: "BINOP", result: t, arg1: left, operator: node.operator, arg2: right });
        return t;
      }
    }
    return "?";
  }

  // ── Color references ────────────────────────────────────────────────────────
  // ColorRef  → just return the name (it's already a defined variable)
  // ColorLiteral → assign rgb values to temps and return a color-string temp

  private genColor(node: any): string {
    if (node.type === "ColorRef") {
      const t = this.newTemp();
      this.emit({ op: "ASSIGN", result: t, arg1: node.name });
      return t;
    }
    // Inline literal rgb  e.g. (255,0,0)
    const tr = this.newTemp();
    const tg = this.newTemp();
    const tb = this.newTemp();
    const tc = this.newTemp();
    this.emit({ op: "ASSIGN", result: tr, arg1: String(node.r) });
    this.emit({ op: "ASSIGN", result: tg, arg1: String(node.g) });
    this.emit({ op: "ASSIGN", result: tb, arg1: String(node.b) });
    this.emit({ op: "ASSIGN", result: tc, arg1: `rgb(${tr},${tg},${tb})` });
    return tc;
  }
}

// ─── Pretty Printer ───────────────────────────────────────────────────────────

export function formatIR(instructions: IRInstruction[]): string {
  const lines: string[] = [];
  let indent = 0;

  for (const instr of instructions) {
    if (instr.op === "LOOP_END") indent = Math.max(0, indent - 1);
    const pad = "  ".repeat(indent);

    switch (instr.op) {
      case "ASSIGN":
        lines.push(`${pad}${instr.result} = ${instr.arg1}`);
        break;
      case "BINOP":
        lines.push(`${pad}${instr.result} = ${instr.arg1} ${instr.operator} ${instr.arg2}`);
        break;
      case "CALL":
        lines.push(`${pad}CALL ${instr.callTarget}, ${instr.callArgs?.join(", ")}`);
        break;
      case "LOOP_START":
        lines.push(`${pad}LOOP_START ${instr.arg1}`);
        indent++;
        break;
      case "LOOP_END":
        lines.push(`${pad}LOOP_END`);
        break;
    }
  }

  return lines.join("\n");
}
