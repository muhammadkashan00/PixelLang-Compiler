import express from 'express';
import cors from 'cors';
import { Lexer } from './compiler/lexer';
import { Parser } from './compiler/parser';
import { SemanticAnalyzer } from './compiler/semantic';
import { Interpreter } from './compiler/interpreter';
import { IRGenerator, formatIR } from './compiler/ir';
import { Optimizer } from './compiler/optimizer';

const app = express();
const port = 3001;

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.json({ status: 'PixelLang API is operational', version: '2.0.0' });
});

app.post('/compile', (req, res) => {
  const { code } = req.body;

  try {
    // ── Phase 1: Lexical Analysis ──────────────────────────────────────────
    const lexer = new Lexer(code);
    const tokens = lexer.tokenize();

    // ── Phase 2: Syntax Analysis (Parsing) ────────────────────────────────
    const parser = new Parser(tokens);
    const ast = parser.parse();

    // ── Phase 3: Semantic Analysis ────────────────────────────────────────
    const semantic = new SemanticAnalyzer();
    const errors = semantic.analyze(ast);

    if (errors.length > 0) {
      return res.status(400).json({ errors: errors.map(e => e.message) });
    }

    // ── Phase 4: Intermediate Code Generation (TAC) ───────────────────────
    const irGen = new IRGenerator();
    const ir = irGen.generate(ast);
    const irText = formatIR(ir);

    // ── Phase 5: Optimization ─────────────────────────────────────────────
    const optimizer = new Optimizer();
    const optimizerResult = optimizer.optimize(ir);
    const optimizedIrText = formatIR(optimizerResult.optimized);

    // ── Phase 6: Code Generation (Interpreter / Virtual Machine) ─────────
    const interpreter = new Interpreter();
    const commands = interpreter.interpret(ast);

    res.json({
      tokens,
      ast,
      ir,
      irText,
      optimizedIr: optimizerResult.optimized,
      optimizedIrText,
      optimizationReports: optimizerResult.reports,
      optimizationStats: {
        foldedCount: optimizerResult.foldedCount,
        eliminatedCount: optimizerResult.eliminatedCount,
      },
      commands,
    });
  } catch (err: any) {
    res.status(400).json({ errors: [err.message] });
  }
});

app.listen(port, () => {
  console.log(`PixelLang Backend listening at http://localhost:${port}`);
});
