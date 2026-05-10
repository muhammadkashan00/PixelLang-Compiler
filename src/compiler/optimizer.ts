import type { IRInstruction } from "./ir";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface OptimizationReport {
  technique: "constant_folding" | "dead_code_elimination";
  before: string;
  after: string;
  description: string;
}

export interface OptimizerResult {
  optimized: IRInstruction[];
  reports: OptimizationReport[];
  foldedCount: number;
  eliminatedCount: number;
}

// ─── Optimizer ────────────────────────────────────────────────────────────────

export class Optimizer {
  public optimize(instructions: IRInstruction[]): OptimizerResult {
    const reports: OptimizationReport[] = [];
    let ir: IRInstruction[] = JSON.parse(JSON.stringify(instructions));

    const fold = this.constantFolding(ir, reports);
    ir = fold.ir;

    const dce = this.deadCodeElimination(ir, reports);
    ir = dce.ir;

    // Filter out eliminated NOPs (we mark them by setting op to a special string)
    const optimized = ir.filter((i) => (i as any)._dead !== true);

    return {
      optimized,
      reports,
      foldedCount: fold.count,
      eliminatedCount: dce.count,
    };
  }

  // ── Pass 1: Constant Folding ───────────────────────────────────────────────
  // If a BINOP's both operands are known numeric constants, replace with ASSIGN.
  // Propagate constant values through subsequent ASSIGNs.

  private constantFolding(
    ir: IRInstruction[],
    reports: OptimizationReport[]
  ): { ir: IRInstruction[]; count: number } {
    // Map: temp/var name → numeric constant string (if known)
    const known = new Map<string, string>();
    let count = 0;

    for (const instr of ir) {
      if (instr.op === "ASSIGN" && instr.result && instr.arg1 !== undefined) {
        // Resolve the arg value if we know it
        const resolvedArg = known.get(instr.arg1) ?? instr.arg1;
        if (resolvedArg !== instr.arg1) instr.arg1 = resolvedArg;
        if (isNumeric(resolvedArg)) {
          known.set(instr.result, resolvedArg);
        }
      }

      if (instr.op === "BINOP") {
        const left  = known.get(instr.arg1!)  ?? instr.arg1!;
        const right = known.get(instr.arg2!)  ?? instr.arg2!;

        // Substitute known values into operands for display
        if (instr.arg1 !== left)  instr.arg1  = left;
        if (instr.arg2 !== right) instr.arg2  = right;

        if (isNumeric(left) && isNumeric(right)) {
          const lv = parseFloat(left);
          const rv = parseFloat(right);
          let res: number;
          switch (instr.operator) {
            case "+": res = lv + rv; break;
            case "-": res = lv - rv; break;
            case "*": res = lv * rv; break;
            case "/": res = rv !== 0 ? lv / rv : 0; break;
            default:  res = 0;
          }

          const before = `${instr.result} = ${left} ${instr.operator} ${right}`;
          const after  = `${instr.result} = ${res}`;

          // Fold: turn BINOP into ASSIGN
          instr.op = "ASSIGN";
          instr.arg1 = String(res);
          instr.arg2 = undefined;
          instr.operator = undefined;

          known.set(instr.result!, String(res));
          count++;

          reports.push({
            technique: "constant_folding",
            before,
            after,
            description: `Compile-time evaluation: '${left} ${instr.operator ?? "op"} ${right}' → ${res}`,
          });
        }
      }

      // Substitute known constants into CALL args
      if (instr.op === "CALL" && instr.callArgs) {
        instr.callArgs = instr.callArgs.map((a) => known.get(a) ?? a);
      }
    }

    return { ir, count };
  }

  // ── Pass 2: Dead Code Elimination ─────────────────────────────────────────
  // A temp produced by ASSIGN or BINOP that is never read by any other
  // instruction is dead. Mark and remove it.

  private deadCodeElimination(
    ir: IRInstruction[],
    reports: OptimizationReport[]
  ): { ir: IRInstruction[]; count: number } {
    // Count reads of each name
    const reads = new Map<string, number>();

    const read = (name?: string) => {
      if (name) reads.set(name, (reads.get(name) ?? 0) + 1);
    };

    for (const instr of ir) {
      if (instr.op === "ASSIGN") read(instr.arg1);
      if (instr.op === "BINOP") { read(instr.arg1); read(instr.arg2); }
      if (instr.op === "CALL") instr.callArgs?.forEach(read);
      if (instr.op === "LOOP_START") read(instr.arg1);
    }

    let count = 0;

    for (const instr of ir) {
      if (
        (instr.op === "ASSIGN" || instr.op === "BINOP") &&
        instr.result &&
        isTemp(instr.result) &&
        (reads.get(instr.result) ?? 0) === 0
      ) {
        const before =
          instr.op === "BINOP"
            ? `${instr.result} = ${instr.arg1} ${instr.operator} ${instr.arg2}`
            : `${instr.result} = ${instr.arg1}`;

        reports.push({
          technique: "dead_code_elimination",
          before,
          after: "NOP (removed)",
          description: `Temp '${instr.result}' is assigned but never used`,
        });

        (instr as any)._dead = true;
        count++;
      }
    }

    return { ir, count };
  }
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function isNumeric(s?: string): boolean {
  return s !== undefined && s.trim() !== "" && !isNaN(Number(s));
}

function isTemp(name: string): boolean {
  return /^t\d+$/.test(name);
}
