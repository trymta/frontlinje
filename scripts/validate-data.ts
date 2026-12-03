// npm run validate-data
// Checks the data files against their schemas and the rules K01–K21 (docs/data.md,
// Kontrolliste for datafilene), writes reports/data-validation.md and exits with code 1
// if any rule that is switched on finds an error.

import fs from 'node:fs';
import path from 'node:path';
import { loadContext, SchemaError } from './validate/context';
import { renderReport, runRules } from './validate/run';

const ROOT = path.resolve(import.meta.dirname, '..');
const config = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts/validate/validation-config.json'), 'utf8')) as {
  currentPhase: number;
};

try {
  const ctx = loadContext(path.join(ROOT, 'src/data'));
  const result = runRules(ctx, config.currentPhase);
  fs.mkdirSync(path.join(ROOT, 'reports'), { recursive: true });
  fs.writeFileSync(path.join(ROOT, 'reports/data-validation.md'), renderReport(ctx, result, config.currentPhase));
  for (const f of result.errors) console.error(`${f.rule} ${f.file} ${f.path}: ${f.message}`);
  const warnings = result.findings.length - result.errors.length;
  console.log(
    `validate-data: ${result.enabled.map((r) => r.id).join(', ')} on. ${result.errors.length} errors, ${warnings} warnings. Report in reports/data-validation.md`,
  );
  if (result.errors.length) process.exit(1);
} catch (e) {
  if (e instanceof SchemaError) {
    console.error(e.message);
    process.exit(1);
  }
  throw e;
}
