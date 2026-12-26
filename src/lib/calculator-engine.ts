export const calculatorKeys = [
  ["MC", "MR", "M−", "M+", "÷"],
  ["AC", "7", "8", "9", "×"],
  ["±", "4", "5", "6", "−"],
  ["%", "1", "2", "3", "+"],
  ["←", "0", ".", "="],
] as const;

type Operator = "+" | "−" | "×" | "÷";
export type CalculatorKey = (typeof calculatorKeys)[number][number];

function calculate(left: number, right: number, operation: Operator) {
  switch (operation) {
    case "+":
      return left + right;
    case "−":
      return left - right;
    case "×":
      return left * right;
    case "÷":
      return left / right;
  }
}

// Reserve one sign position on the ten digit display. Fail visibly on overflow.
function fit(n: number) {
  if (!Number.isFinite(n) || Math.abs(n) >= 1e10) return "Error";
  const digits = String(Math.floor(Math.abs(n))).length;
  const rounded = Number(n.toFixed(10 - digits));
  if (Math.abs(rounded) >= 1e10 || (n !== 0 && rounded === 0)) return "Error";
  return rounded === 0
    ? "0"
    : Math.abs(rounded) < 1e-6
      ? rounded.toFixed(9).replace(/0+$/, "")
      : String(rounded);
}

export function calculatorState() {
  const screen = { entry: "0", memory: 0, operation: null as Operator | null };
  let accumulator = 0,
    replace = true,
    repeat: Operator | null = null,
    operand = 0;
  function clear() {
    accumulator = 0;
    replace = true;
    repeat = null;
    screen.entry = "0";
    screen.operation = null;
  }
  function input(key: CalculatorKey) {
    if (key === "AC") {
      clear();
      return;
    }
    if (key === "MC") {
      screen.memory = 0;
      return;
    }
    if (screen.entry === "Error") {
      if (!/^[0-9.]$/.test(key) && key !== "MR") return;
      clear();
    }
    if (key === "MR") {
      screen.entry = fit(screen.memory);
      replace = false;
      repeat = null;
      return;
    }
    if (/^[0-9.]$/.test(key)) {
      repeat = null;
      if (replace) screen.entry = "0";
      replace = false;
      if (key === ".") {
        if (!screen.entry.includes(".")) screen.entry += ".";
      } else if (screen.entry.replace(/[.\-]/g, "").length < 10) {
        screen.entry =
          screen.entry === "0"
            ? key
            : screen.entry === "-0"
              ? "-" + key
              : screen.entry + key;
      }
      return;
    }
    const value = Number(screen.entry);
    if (key === "M+" || key === "M−") {
      const next = fit(screen.memory + (key === "M+" ? value : -value));
      if (next === "Error") screen.entry = next;
      else screen.memory = Number(next);
      replace = true;
      return;
    }
    if (key === "←") {
      if (!replace) {
        const trimmed = screen.entry.slice(0, -1);
        screen.entry = trimmed === "" || trimmed === "-" ? "0" : trimmed;
      }
      return;
    }
    if (key === "±") {
      if (replace && screen.operation) screen.entry = "-0";
      else
        screen.entry = screen.entry.startsWith("-")
          ? screen.entry.slice(1)
          : "-" + screen.entry;
      replace = false;
      repeat = null;
      return;
    }
    if (key === "%") {
      const amount =
        screen.operation === "+" || screen.operation === "−"
          ? accumulator * value
          : value;
      screen.entry = fit(amount / 100);
      replace = false;
      repeat = null;
      return;
    }
    if (key === "=") {
      if (screen.operation) {
        repeat = screen.operation;
        operand = value;
        screen.entry = fit(calculate(accumulator, operand, screen.operation));
        screen.operation = null;
      } else if (repeat) screen.entry = fit(calculate(value, operand, repeat));
      replace = true;
      return;
    }
    if (key === "+" || key === "−" || key === "×" || key === "÷") {
      if (!replace && screen.operation)
        screen.entry = fit(calculate(accumulator, value, screen.operation));
      if (screen.entry === "Error") {
        screen.operation = null;
        return;
      }
      accumulator = Number(screen.entry);
      screen.operation = key;
      repeat = null;
      replace = true;
    }
  }
  return { screen, input };
}
