import { TokenType } from "./types";
import type { Token, ASTNode } from "./types";

export class Parser {
  private tokens: Token[];
  private pos: number = 0;

  constructor(tokens: Token[]) {
    this.tokens = tokens;
  }

  private peek(): Token {
    return this.tokens[this.pos];
  }

  private advance(): Token {
    return this.tokens[this.pos++];
  }

  private expect(type: TokenType): Token {
    const token = this.peek();
    if (token.type !== type) {
      throw new Error(
        `Syntax Error: Expected ${type} but found ${token.type} ('${token.value}') at line ${token.line}, column ${token.column}`
      );
    }
    return this.advance();
  }

  public parse(): ASTNode {
    const body: ASTNode[] = [];
    while (this.peek().type !== TokenType.EOF) {
      body.push(this.parseStatement());
    }
    return { type: "Program", body };
  }

  private parseStatement(): ASTNode {
    const token = this.peek();
    switch (token.type) {
      case TokenType.CANVAS:
        return this.parseCanvas();
      case TokenType.COLOR:
        return this.parseColor();
      case TokenType.DRAW_PIXEL:
        return this.parseDrawPixel();
      case TokenType.DRAW_RECT:
        return this.parseDrawRect();
      case TokenType.LOOP:
        return this.parseLoop();
      case TokenType.IDENTIFIER:
        return this.parseAssignment();
      default:
        throw new Error(
          `Syntax Error: Unexpected token ${token.type} ('${token.value}') at line ${token.line}, column ${token.column}`
        );
    }
  }

  private parseCanvas(): ASTNode {
    this.advance(); // canvas
    const width = this.expect(TokenType.NUMBER).value;
    const height = this.expect(TokenType.NUMBER).value;
    return { type: "CanvasStmt", width: Number(width), height: Number(height) };
  }

  private parseColor(): ASTNode {
    this.advance(); // color
    const name = this.expect(TokenType.IDENTIFIER).value;
    this.expect(TokenType.EQUALS);
    this.expect(TokenType.LPAREN);
    const r = this.expect(TokenType.NUMBER).value;
    this.expect(TokenType.COMMA);
    const g = this.expect(TokenType.NUMBER).value;
    this.expect(TokenType.COMMA);
    const b = this.expect(TokenType.NUMBER).value;
    this.expect(TokenType.RPAREN);
    return {
      type: "ColorStmt",
      name,
      value: { r: Number(r), g: Number(g), b: Number(b) },
    };
  }

  private parseDrawPixel(): ASTNode {
    this.advance(); // draw_pixel
    const x = this.parseExpression();
    this.expect(TokenType.COMMA);
    const y = this.parseExpression();
    this.expect(TokenType.COMMA);
    const color = this.parseColorReference();
    return { type: "DrawPixelStmt", x, y, color };
  }

  private parseDrawRect(): ASTNode {
    this.advance(); // draw_rect
    const x = this.parseExpression();
    this.expect(TokenType.COMMA);
    const y = this.parseExpression();
    this.expect(TokenType.COMMA);
    const w = this.parseExpression();
    this.expect(TokenType.COMMA);
    const h = this.parseExpression();
    this.expect(TokenType.COMMA);
    const color = this.parseColorReference();
    return { type: "DrawRectStmt", x, y, w, h, color };
  }

  private parseLoop(): ASTNode {
    this.advance(); // loop
    const count = this.parseExpression();
    this.expect(TokenType.TIMES);
    const body: ASTNode[] = [];
    while (this.peek().type !== TokenType.END && this.peek().type !== TokenType.EOF) {
      body.push(this.parseStatement());
    }
    this.expect(TokenType.END);
    return { type: "LoopStmt", count, body };
  }

  private parseAssignment(): ASTNode {
    const name = this.advance().value;
    this.expect(TokenType.EQUALS);
    const value = this.parseExpression();
    return { type: "VarAssign", name, value };
  }

  private parseColorReference(): any {
    const token = this.peek();
    if (token.type === TokenType.IDENTIFIER) {
      return { type: "ColorRef", name: this.advance().value };
    } else if (token.type === TokenType.LPAREN) {
      this.advance();
      const r = this.expect(TokenType.NUMBER).value;
      this.expect(TokenType.COMMA);
      const g = this.expect(TokenType.NUMBER).value;
      this.expect(TokenType.COMMA);
      const b = this.expect(TokenType.NUMBER).value;
      this.expect(TokenType.RPAREN);
      return { type: "ColorLiteral", r: Number(r), g: Number(g), b: Number(b) };
    }
    throw new Error(`Syntax Error: Expected color reference or RGB tuple at line ${token.line}`);
  }

  private parseExpression(): ASTNode {
    let node = this.parseTerm();
    while (this.peek().type === TokenType.PLUS || this.peek().type === TokenType.MINUS) {
      const operator = this.advance().value;
      const right = this.parseTerm();
      node = { type: "BinaryExpr", left: node, operator, right };
    }
    return node;
  }

  private parseTerm(): ASTNode {
    let node = this.parseFactor();
    while (this.peek().type === TokenType.STAR || this.peek().type === TokenType.SLASH) {
      const operator = this.advance().value;
      const right = this.parseFactor();
      node = { type: "BinaryExpr", left: node, operator, right };
    }
    return node;
  }

  private parseFactor(): ASTNode {
    const token = this.peek();
    if (token.type === TokenType.NUMBER) {
      return { type: "Literal", value: Number(this.advance().value) };
    } else if (token.type === TokenType.IDENTIFIER) {
      return { type: "Identifier", name: this.advance().value };
    } else if (token.type === TokenType.LPAREN) {
      this.advance();
      const expr = this.parseExpression();
      this.expect(TokenType.RPAREN);
      return expr;
    }
    throw new Error(`Syntax Error: Unexpected token ${token.type} in expression at line ${token.line}`);
  }
}
