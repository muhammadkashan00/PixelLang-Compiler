export enum TokenType {
  CANVAS = "CANVAS",
  COLOR = "COLOR",
  DRAW_PIXEL = "DRAW_PIXEL",
  DRAW_RECT = "DRAW_RECT",
  LOOP = "LOOP",
  TIMES = "TIMES",
  END = "END",
  NUMBER = "NUMBER",
  IDENTIFIER = "IDENTIFIER",
  LPAREN = "LPAREN",
  RPAREN = "RPAREN",
  COMMA = "COMMA",
  EQUALS = "EQUALS",
  PLUS = "PLUS",
  MINUS = "MINUS",
  STAR = "STAR",
  SLASH = "SLASH",
  EOF = "EOF",
}

export interface Token {
  type: TokenType;
  value: string;
  line: number;
  column: number;
}

export interface ASTNode {
  type: string;
  [key: string]: any;
}
