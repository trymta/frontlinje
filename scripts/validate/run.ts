// Runs the rules and writes reports/data-validation.md.

import { RULES, type Finding, type Rule } from './rules';
import type { DataContext } from './context';

export interface ValidationResult {
  enabled: Rule[];
  disabled: Rule[];
  findings: Finding[];
  errors: Finding[];
}

export function runRules(ctx: DataContext, currentPhase: number): ValidationResult {
  const enabled = RULES.filter((r) => r.phase <= currentPhase);
  const disabled = RULES.filter((r) => r.phase > currentPhase);
  const findings = enabled.flatMap((r) => r.check(ctx));
  return { enabled, disabled, findings, errors: findings.filter((f) => f.severity === 'error') };
}

export function renderReport(ctx: DataContext, result: ValidationResult, currentPhase: number): string {
  const lines: string[] = [];
  lines.push('# Data validation', '');
  lines.push(`Phase ${currentPhase}. Map source: ${ctx.map.source}. Rules on: ${result.enabled.map((r) => r.id).join(', ')}.`);
  lines.push(`Rules off until their phase: ${result.disabled.map((r) => `${r.id} (phase ${r.phase})`).join(', ')}.`, '');
  lines.push(`Errors: ${result.errors.length}. Warnings: ${result.findings.length - result.errors.length}.`, '');

  const esc = (s: string) => s.replace(/\|/g, '\\|');
  for (const id of Object.keys(ctx.scenarios)) {
    const file = `src/data/scenarios/${id}.json`;
    const rows = result.findings.filter((f) => f.file === file && f.rule !== 'K21');
    lines.push(`## ${id}`, '');
    if (!rows.length) {
      lines.push('No findings.', '');
      continue;
    }
    lines.push('| Rule | Severity | Path | Message |', '| --- | --- | --- | --- |');
    for (const f of rows) lines.push(`| ${f.rule} | ${f.severity} | ${esc(f.path)} | ${esc(f.message)} |`);
    lines.push('');
  }

  const other = result.findings.filter((f) => !f.file.startsWith('src/data/scenarios/') && f.rule !== 'K21');
  lines.push('## Other files', '');
  if (!other.length) lines.push('No findings.', '');
  else {
    lines.push('| Rule | Severity | File | Path | Message |', '| --- | --- | --- | --- | --- |');
    for (const f of other) lines.push(`| ${f.rule} | ${f.severity} | ${f.file} | ${esc(f.path)} | ${esc(f.message)} |`);
    lines.push('');
  }

  const est = result.findings.filter((f) => f.rule === 'K21');
  lines.push(`## Estimates (K21): ${est.length}`, '');
  for (const f of est) lines.push(`- ${f.file} \`${f.path}\`: ${f.message}`);
  lines.push('');
  return lines.join('\n');
}
