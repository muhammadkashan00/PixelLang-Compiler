import type { ASTNode } from "./types";

export interface SemanticError {
  message: string;
  node: ASTNode;
}

export class SemanticAnalyzer {
  private variables: Set<string> = new Set();
  private colors: Set<string> = new Set();
  private hasCanvas: boolean = false;
  private errors: SemanticError[] = [];

  public analyze(ast: ASTNode): SemanticError[] {
    this.errors = [];
    this.variables.clear();
    this.colors.clear();
    this.hasCanvas = false;

    if (ast.type === "Program") {
      for (const stmt of ast.body) {
        this.analyzeStatement(stmt);
      }
    }

    if (!this.hasCanvas && ast.body.length > 0) {
      this.errors.push({
        message: "Semantic Error: Canvas is not defined. Use 'canvas width height'.",
        node: ast,
      });
    }

    return this.errors;
  }

  private analyzeStatement(node: ASTNode) {
    switch (node.type) {
      case "CanvasStmt":
        if (this.hasCanvas) {
          this.errors.push({ message: "Semantic Error: Canvas already defined.", node });
        }
        this.hasCanvas = true;
        break;

      case "ColorStmt":
        this.colors.add(node.name);
        break;

      case "VarAssign":
        this.analyzeExpression(node.value);
        this.variables.add(node.name);
        break;

      case "DrawPixelStmt":
      case "DrawRectStmt":
        if (!this.hasCanvas) {
          this.errors.push({ message: "Semantic Error: Cannot draw before defining canvas.", node });
        }
        this.analyzeExpression(node.x);
        this.analyzeExpression(node.y);
        if (node.type === "DrawRectStmt") {
          this.analyzeExpression(node.w);
          this.analyzeExpression(node.h);
        }
        this.analyzeColorReference(node.color);
        break;

      case "LoopStmt":
        this.analyzeExpression(node.count);
        // Scoped variables could be added here if language supported them
        for (const stmt of node.body) {
          this.analyzeStatement(stmt);
        }
        break;
    }
  }

  private analyzeExpression(node: ASTNode) {
    if (node.type === "Identifier") {
      if (!this.variables.has(node.name)) {
        this.errors.push({ message: `Semantic Error: Variable '${node.name}' is not defined.`, node });
      }
    } else if (node.type === "BinaryExpr") {
      this.analyzeExpression(node.left);
      this.analyzeExpression(node.right);
    }
  }

  private analyzeColorReference(node: any) {
    if (node.type === "ColorRef") {
      if (!this.colors.has(node.name)) {
        this.errors.push({ message: `Semantic Error: Color '${node.name}' is not defined.`, node });
      }
    }
  }
}
