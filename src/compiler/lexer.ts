import { TokenType } from "./types";
import type { Token } from "./types";

export class Lexer {
  private input: string;
  private pos: number = 0;
  private line: number = 1;
  private column: number = 1;

  constructor(input: string) {
    this.input = input;
  }

  private peek(): string {
    return this.input[this.pos] || "";
  }

  private advance(): string {
    const char = this.input[this.pos++];
    if (char === "\n") {
      this.line++;
      this.column = 1;
    } else {
      this.column++;
    }
    return char;
  }

  private isWhitespace(char: string): boolean {
    return /\s/.test(char);
  }

  private isDigit(char: string): boolean {
    return /[0-9]/.test(char);
  }

  private isAlpha(char: string): boolean {
    return /[a-zA-Z_]/.test(char);
  }

  private skipLineComment(): void {
    // Skip the //
    this.advance();
    this.advance();
    // Skip until end of line
    while (this.pos < this.input.length && this.peek() !== "\n") {
      this.advance();
    }
  }

  public tokenize(): Token[] {
    const tokens: Token[] = [];

    while (this.pos < this.input.length) {
      const char = this.peek();

      if (this.isWhitespace(char)) {
        this.advance();
        continue;
      }

      if (this.isDigit(char)) {
        tokens.push(this.readNumber());
        continue;
      }

      if (this.isAlpha(char)) {
        tokens.push(this.readIdentifier());
        continue;
      }

      // Handle comments
      if (char === "/" && this.input[this.pos + 1] === "/") {
        this.skipLineComment();
        continue;
      }

      switch (char) {
        case "(":
          tokens.push(this.createToken(TokenType.LPAREN, this.advance()));
          break;
        case ")":
          tokens.push(this.createToken(TokenType.RPAREN, this.advance()));
          break;
        case ",":
          tokens.push(this.createToken(TokenType.COMMA, this.advance()));
          break;
        case "=":
          tokens.push(this.createToken(TokenType.EQUALS, this.advance()));
          break;
        case "+":
          tokens.push(this.createToken(TokenType.PLUS, this.advance()));
          break;
        case "-":
          tokens.push(this.createToken(TokenType.MINUS, this.advance()));
          break;
        case "*":
          tokens.push(this.createToken(TokenType.STAR, this.advance()));
          break;
        case "/":
          tokens.push(this.createToken(TokenType.SLASH, this.advance()));
          break;
        default:
          throw new Error(`Lexical Error: Unexpected character '${char}' at line ${this.line}, column ${this.column}`);
      }
    }

    tokens.push({ type: TokenType.EOF, value: "", line: this.line, column: this.column });
    return tokens;
  }

  private readNumber(): Token {
    let value = "";
    const startLine = this.line;
    const startColumn = this.column;
    while (this.isDigit(this.peek())) {
      value += this.advance();
    }
    return { type: TokenType.NUMBER, value, line: startLine, column: startColumn };
  }

  private readIdentifier(): Token {
    let value = "";
    const startLine = this.line;
    const startColumn = this.column;
    while (this.isAlpha(this.peek()) || this.isDigit(this.peek())) {
      value += this.advance();
    }

    const keywords: { [key: string]: TokenType } = {
      canvas: TokenType.CANVAS,
      color: TokenType.COLOR,
      draw_pixel: TokenType.DRAW_PIXEL,
      draw_rect: TokenType.DRAW_RECT,
      loop: TokenType.LOOP,
      times: TokenType.TIMES,
      end: TokenType.END,
    };

    const type = keywords[value] || TokenType.IDENTIFIER;
    return { type, value, line: startLine, column: startColumn };
  }

  private createToken(type: TokenType, value: string): Token {
    return { type, value, line: this.line, column: this.column - value.length };
  }
}
