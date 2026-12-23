import { createInterface } from 'node:readline/promises';

export function isInteractive(yes?: boolean): boolean {
  return Boolean(process.stdin.isTTY) && !yes;
}

export async function promptText(
  question: string,
  defaultValue: string,
  interactive: boolean,
): Promise<string> {
  if (!interactive) {
    return defaultValue;
  }

  const rl = createInterface({ input: process.stdin, output: process.stdout });
  try {
    const hint = defaultValue ? ` (${defaultValue})` : '';
    const answer = await rl.question(`${question}${hint}: `);
    return answer.trim() || defaultValue;
  } finally {
    rl.close();
  }
}

export async function promptYesNo(
  question: string,
  defaultYes: boolean,
  interactive: boolean,
): Promise<boolean> {
  if (!interactive) {
    return defaultYes;
  }

  const hint = defaultYes ? 'Y/n' : 'y/N';
  const answer = await promptText(`${question} [${hint}]`, defaultYes ? 'y' : 'n', true);
  const normalized = answer.trim().toLowerCase();
  if (normalized === 'y' || normalized === 'yes') {
    return true;
  }
  if (normalized === 'n' || normalized === 'no') {
    return false;
  }
  return defaultYes;
}

export interface PromptChoice<T extends string> {
  value: T;
  label: string;
}

/**
 * Numbered list; the answer is the number or the value itself. An empty or
 * unknown answer picks the default. Non-interactive runs return the default.
 */
export async function promptChoice<T extends string>(
  question: string,
  choices: readonly PromptChoice<T>[],
  defaultValue: T,
  interactive: boolean,
): Promise<T> {
  if (!interactive) {
    return defaultValue;
  }

  const defaultIndex = Math.max(
    0,
    choices.findIndex((choice) => choice.value === defaultValue),
  );
  console.log(question);
  choices.forEach((choice, index) => {
    console.log(`  ${index + 1}. ${choice.label}`);
  });
  const answer = (await promptText('Choose', String(defaultIndex + 1), true)).trim().toLowerCase();
  const byNumber = choices[Number(answer) - 1];
  if (byNumber) {
    return byNumber.value;
  }
  return choices.find((choice) => choice.value === answer)?.value ?? defaultValue;
}
