import type { ASTNode } from "./types";

export interface RenderCommand {
  type: "pixel" | "rect" | "canvas";
  x?: number;
  y?: number;
  w?: number;
  h?: number;
  color?: string;
}

export class Interpreter {
  private variables: Map<string, number> = new Map();
  private colors: Map<string, string> = new Map();
  private renderCommands: RenderCommand[] = [];

  public interpret(ast: ASTNode): RenderCommand[] {
    this.renderCommands = [];
    this.variables.clear();
    this.colors.clear();

    if (ast.type === "Program") {
      for (const stmt of ast.body) {
        this.execute(stmt);
      }
    }
    return this.renderCommands;
  }

  private execute(node: ASTNode) {
    switch (node.type) {
      case "CanvasStmt":
        this.renderCommands.push({ type: "canvas", w: node.width, h: node.height });
        break;

      case "ColorStmt":
        this.colors.set(node.name, `rgb(${node.value.r},${node.value.g},${node.value.b})`);
        break;

      case "VarAssign":
        this.variables.set(node.name, this.evaluate(node.value));
        break;

      case "DrawPixelStmt":
        this.renderCommands.push({
          type: "pixel",
          x: this.evaluate(node.x),
          y: this.evaluate(node.y),
          color: this.resolveColor(node.color),
        });
        break;

      case "DrawRectStmt":
        this.renderCommands.push({
          type: "rect",
          x: this.evaluate(node.x),
          y: this.evaluate(node.y),
          w: this.evaluate(node.w),
          h: this.evaluate(node.h),
          color: this.resolveColor(node.color),
        });
        break;

      case "LoopStmt":
        const iterations = this.evaluate(node.count);
        if (node.body && Array.isArray(node.body)) {
          for (let i = 0; i < iterations; i++) {
            // If the language supported a loop variable like 'i', we would set it here
            // this.variables.set('i', i);
            for (const stmt of node.body) {
              if (stmt) this.execute(stmt);
            }
          }
        }
        break;

      default:
        console.warn(`Unknown statement type: ${node.type}`);
        break;
    }
  }

  private evaluate(node: ASTNode): number {
    switch (node.type) {
      case "Literal":
        return node.value;
      case "Identifier":
        return this.variables.get(node.name) || 0;
      case "BinaryExpr":
        const left = this.evaluate(node.left);
        const right = this.evaluate(node.right);
        switch (node.operator) {
          case "+": return left + right;
          case "-": return left - right;
          case "*": return left * right;
          case "/": return left / right;
          default: return 0;
        }
    }
    return 0;
  }

  private resolveColor(node: any): string {
    if (node.type === "ColorLiteral") {
      return `rgb(${node.r},${node.g},${node.b})`;
    } else if (node.type === "ColorRef") {
      return this.colors.get(node.name) || "black";
    }
    return "black";
  }
}
