import express from 'express';
import cors from 'cors';
import { Lexer } from './compiler/lexer';
import { Parser } from './compiler/parser';
import { SemanticAnalyzer } from './compiler/semantic';
import { Interpreter } from './compiler/interpreter';

const app = express();
const port = 3001;

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.json({ status: 'PixelLang API is operational', version: '1.0.0' });
});

app.post('/compile', (req, res) => {
  const { code } = req.body;

  try {
    const lexer = new Lexer(code);
    const tokens = lexer.tokenize();

    const parser = new Parser(tokens);
    const ast = parser.parse();

    const semantic = new SemanticAnalyzer();
    const errors = semantic.analyze(ast);

    if (errors.length > 0) {
      return res.status(400).json({ errors: errors.map(e => e.message) });
    }

    const interpreter = new Interpreter();
    const commands = interpreter.interpret(ast);

    res.json({
      tokens,
      ast,
      commands
    });
  } catch (err: any) {
    res.status(400).json({ errors: [err.message] });
  }
});

app.listen(port, () => {
  console.log(`PixelLang Backend listening at http://localhost:${port}`);
});
