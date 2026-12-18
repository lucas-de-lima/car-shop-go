#!/usr/bin/env node
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync, appendFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const root = resolve(process.cwd());
const harnessDir = join(root, '.harness');
const runsDir = join(harnessDir, 'runs');

function nowIso() {
  return new Date().toISOString();
}

function sha256Buffer(buf) {
  return createHash('sha256').update(buf).digest('hex');
}

function runCmd(cmd, args) {
  const startedAt = nowIso();
  const res = spawnSync(cmd, args, {
    cwd: root,
    encoding: 'utf8',
    shell: false,
  });
  const finishedAt = nowIso();
  return {
    command: [cmd, ...args].join(' '),
    exitCode: res.status ?? (res.error ? 1 : 0),
    stdout: res.stdout ?? '',
    stderr: (res.stderr ?? '') + (res.error ? `\n${res.error.message}` : ''),
    startedAt,
    finishedAt,
    spawnError: res.error ? res.error.message : null,
  };
}

function getGitInfo() {
  const commitRes = runCmd('git', ['rev-parse', 'HEAD']);
  const branchRes = runCmd('git', ['branch', '--show-current']);
  const statusRes = runCmd('git', ['status', '--short']);
  return {
    commit: commitRes.exitCode === 0 ? commitRes.stdout.trim() : 'unknown',
    branch: branchRes.exitCode === 0 ? branchRes.stdout.trim() : 'unknown',
    dirty: statusRes.exitCode === 0 ? statusRes.stdout.trim().length > 0 : null,
  };
}

function main() {
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const runId = `run-${stamp}`;
  const runDir = join(runsDir, runId);
  const artifactsDir = join(runDir, 'artifacts');

  mkdirSync(artifactsDir, { recursive: true });

  const eventsPath = join(runDir, 'events.jsonl');
  const emitEvent = (type, detail) => {
    appendFileSync(
      eventsPath,
      JSON.stringify({ timestamp: nowIso(), run_id: runId, type, ...detail }) + '\n',
      'utf8'
    );
  };

  emitEvent('run_started', { workspace: root, work_mode: 'validation' });

  const git = getGitInfo();
  const goVer = runCmd('go', ['version']);
  const nodeVer = runCmd('node', ['--version']);

  if (goVer.spawnError) {
    const blockedRun = {
      schema_version: 1,
      run_id: runId,
      workspace: root,
      work_mode: 'validation',
      objective: 'Run approved Go static analysis and unit tests',
      git,
      tools: {
        go: { available: false, error: goVer.spawnError },
        node: { available: !nodeVer.spawnError, version: nodeVer.stdout.trim() },
      },
      status: 'blocked',
      reason: 'Go runtime not available',
      started_at: nowIso(),
      finished_at: nowIso(),
    };
    writeFileSync(join(runDir, 'run.json'), JSON.stringify(blockedRun, null, 2) + '\n', 'utf8');
    emitEvent('run_finished', { status: 'blocked', reason: 'Go runtime not available' });
    process.exitCode = 2;
    return;
  }

  emitEvent('tools_discovered', {
    go: goVer.stdout.trim(),
    node: nodeVer.stdout.trim(),
  });

  const approvedChecks = [
    { id: 'go-vet', cmd: 'go', args: ['vet', './...'] },
    { id: 'go-test-unit', cmd: 'go', args: ['test', '-v', './tests/...'] },
  ];

  const results = [];
  const evidenceItems = [];

  for (const check of approvedChecks) {
    emitEvent('check_started', { check_id: check.id, command: [check.cmd, ...check.args].join(' ') });
    const res = runCmd(check.cmd, check.args);
    const status = res.exitCode === 0 ? 'passed' : 'failed';

    const stdoutFile = `${check.id}.stdout.txt`;
    const stderrFile = `${check.id}.stderr.txt`;
    const stdoutPath = join(artifactsDir, stdoutFile);
    const stderrPath = join(artifactsDir, stderrFile);

    writeFileSync(stdoutPath, res.stdout, 'utf8');
    writeFileSync(stderrPath, res.stderr, 'utf8');

    evidenceItems.push({
      id: `${check.id}-stdout`,
      path: `artifacts/${stdoutFile}`,
      sha256: sha256Buffer(Buffer.from(res.stdout, 'utf8')),
      bytes: Buffer.byteLength(res.stdout, 'utf8'),
    });
    evidenceItems.push({
      id: `${check.id}-stderr`,
      path: `artifacts/${stderrFile}`,
      sha256: sha256Buffer(Buffer.from(res.stderr, 'utf8')),
      bytes: Buffer.byteLength(res.stderr, 'utf8'),
    });

    results.push({
      id: check.id,
      command: res.command,
      exit_code: res.exitCode,
      status,
      started_at: res.startedAt,
      finished_at: res.finishedAt,
    });

    emitEvent('check_finished', { check_id: check.id, exit_code: res.exitCode, status });
  }

  const allPassed = results.every((r) => r.status === 'passed');
  const finalStatus = allPassed ? 'completed' : 'failed';

  const runJson = {
    schema_version: 1,
    run_id: runId,
    workspace: root,
    work_mode: 'validation',
    objective: 'Run approved Go static analysis (go vet ./...) and unit tests (go test -v ./tests/...)',
    git,
    tools: {
      go: { available: true, version: goVer.stdout.trim() },
      node: { available: true, version: nodeVer.stdout.trim() },
    },
    checks: results,
    status: finalStatus,
    finished_at: nowIso(),
  };

  const runJsonStr = JSON.stringify(runJson, null, 2) + '\n';
  writeFileSync(join(runDir, 'run.json'), runJsonStr, 'utf8');

  const checkpoint = {
    schema_version: 1,
    run_id: runId,
    status: finalStatus,
    last_completed_check: results[results.length - 1]?.id ?? null,
    updated_at: nowIso(),
  };
  writeFileSync(join(runDir, 'checkpoint.json'), JSON.stringify(checkpoint, null, 2) + '\n', 'utf8');

  const evidenceIndex = {
    schema_version: 1,
    run_id: runId,
    artifacts: evidenceItems,
    run_json_sha256: sha256Buffer(Buffer.from(runJsonStr, 'utf8')),
  };
  writeFileSync(join(runDir, 'evidence-index.json'), JSON.stringify(evidenceIndex, null, 2) + '\n', 'utf8');

  const handoff = [
    `# Handoff — ${runId}`,
    '',
    `- **Status**: \`${finalStatus}\``,
    `- **Workspace**: \`${root}\``,
    `- **Git**: branch \`${git.branch}\`, commit \`${git.commit}\``,
    `- **Go**: \`${goVer.stdout.trim()}\``,
    '',
    '## Checks',
    ...results.map((r) => `- \`${r.command}\`: \`${r.status}\` (exit \`${r.exit_code}\`)`),
    '',
    '## Artifacts',
    ...evidenceItems.map((e) => `- \`${e.path}\` (sha256: \`${e.sha256}\`, ${e.bytes} bytes)`),
    '',
  ].join('\n');
  writeFileSync(join(runDir, 'handoff.md'), handoff, 'utf8');

  emitEvent('run_finished', { status: finalStatus });
  console.log(JSON.stringify({ run_id: runId, status: finalStatus, checks: results }, null, 2));

  if (!allPassed) {
    process.exitCode = 1;
  }
}

main();
