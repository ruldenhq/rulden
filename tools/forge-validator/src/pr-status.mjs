#!/usr/bin/env node

import { execFile } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';

import {
  renderPrOperatorCommand,
} from './pr-command-contract.mjs';

import { collectLifecycleStatus } from './status.mjs';

const execFileAsync = promisify(execFile);

import {
  CLI_EXIT_SUCCESS,
  isExplicitHelp,
  writeHelp,
} from './cli-usage.mjs';

const packageDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const defaultRepositoryRoot = path.resolve(packageDir, '..', '..');

function normalizeGhState(value) {
  return String(value ?? '').trim().toUpperCase();
}

function parseJsonArray(stdout) {
  const text = String(stdout ?? '').trim();

  if (!text) {
    return [];
  }

  const parsed = JSON.parse(text);

  return Array.isArray(parsed) ? parsed : [];
}

async function defaultRunGh(repositoryRoot, args) {
  return execFileAsync('gh', args, {
    cwd: repositoryRoot,
    maxBuffer: 1024 * 1024,
  });
}

async function defaultRunGit(repositoryRoot, args) {
  return execFileAsync('git', args, {
    cwd: repositoryRoot,
    maxBuffer: 1024 * 1024,
  });
}

const IMPLEMENTATION_TASK_PR_FIELDS = [
  'number',
  'title',
  'body',
  'url',
  'state',
  'isDraft',
  'headRefName',
  'headRefOid',
  'baseRefName',
  'mergeable',
  'reviewDecision',
  'mergedAt',
  'mergeCommit',
].join(',');

export function completionBranchForTask(taskId) {
  return `chore/complete-${taskId}`;
}

export function taskIdFromCompletionBranch(branch) {
  const match = String(branch ?? '').match(/^chore\/complete-(TASK-\d{4})$/);

  return match ? match[1] : null;
}

export function isCompletionBranch(branch) {
  return taskIdFromCompletionBranch(branch) !== null;
}

export async function readTaskContractStatus(repositoryRoot, taskId) {
  if (!taskId) {
    return null;
  }

  try {
    const contractPath = path.join(repositoryRoot, '.forge', 'tasks', `${taskId}.yaml`);
    const content = await fs.readFile(contractPath, 'utf8');
    const match = content.match(/^status:\s*([a-z_]+)\s*$/m);

    return match ? match[1] : null;
  } catch {
    return null;
  }
}

export function extractTaskStatusFromLifecycleStatus(status) {
  if (status.taskStatus) {
    return status.taskStatus;
  }

  const taskId = status.taskBoard?.activeTaskId;

  if (!taskId) {
    return null;
  }

  const nowLine = status.taskBoard?.board?.now?.find((line) => line.includes(`\`${taskId}\``)) ?? '';
  const match = nowLine.match(/\(`?([a-z_]+)`?\)/);

  return match ? match[1] : null;
}

export function summarizeChecks(checks) {
  const summary = {
    status: 'none',
    total: 0,
    passing: 0,
    failing: 0,
    pending: 0,
    skipped: 0,
  };

  for (const check of checks ?? []) {
    summary.total += 1;

    const normalized = [
      check.bucket,
      check.conclusion,
      check.state,
    ].filter(Boolean).join(' ').toLowerCase();

    if (
      normalized.includes('fail')
      || normalized.includes('failure')
      || normalized.includes('timed_out')
      || normalized.includes('action_required')
    ) {
      summary.failing += 1;
    } else if (
      normalized.includes('pending')
      || normalized.includes('queued')
      || normalized.includes('in_progress')
      || normalized.includes('requested')
      || normalized.includes('waiting')
    ) {
      summary.pending += 1;
    } else if (
      normalized.includes('skip')
      || normalized.includes('cancel')
    ) {
      summary.skipped += 1;
    } else if (
      normalized.includes('pass')
      || normalized.includes('success')
      || normalized.includes('completed')
    ) {
      summary.passing += 1;
    } else {
      summary.pending += 1;
    }
  }

  if (summary.failing > 0) {
    summary.status = 'failing';
  } else if (summary.pending > 0) {
    summary.status = 'pending';
  } else if (summary.total > 0) {
    summary.status = 'passing';
  }

  return summary;
}

export function notApplicablePrStatus(kind, headBranch = null) {
  return {
    kind,
    headBranch,
    lookupState: 'not_applicable',
    pr: null,
    checks: {
      status: 'not_applicable',
      total: 0,
      passing: 0,
      failing: 0,
      pending: 0,
      skipped: 0,
    },
  };
}

export async function findPrByHeadBranch(repositoryRoot, headBranch, runGh = defaultRunGh) {
  if (!headBranch) {
    return {
      lookupState: 'not_applicable',
      pr: null,
    };
  }

  try {
    const result = await runGh(repositoryRoot, [
      'pr',
      'list',
      '--state',
      'all',
      '--head',
      headBranch,
      '--json',
      'number,title,url,state,isDraft,headRefName,baseRefName,mergeable,reviewDecision',
      '--limit',
      '20',
    ]);

    const prs = parseJsonArray(result.stdout)
      .sort((left, right) => Number(right.number ?? 0) - Number(left.number ?? 0));

    if (prs.length > 1) {
      return {
        lookupState: 'ambiguous',
        pr: null,
        candidates: prs,
      };
    }

    return {
      lookupState:
        prs.length === 1
          ? 'resolved'
          : 'missing',
      pr: prs[0] ?? null,
    };
  } catch (error) {
    return {
      lookupState: 'unknown',
      pr: null,
      error: error.message,
    };
  }
}

export async function readPrChecks(repositoryRoot, pr, runGh = defaultRunGh) {
  if (!pr?.number) {
    return {
      status: 'not_applicable',
      total: 0,
      passing: 0,
      failing: 0,
      pending: 0,
      skipped: 0,
    };
  }

  try {
    const result = await runGh(repositoryRoot, [
      'pr',
      'checks',
      String(pr.number),
      '--json',
      'name,state,bucket,link',
    ]);

    return summarizeChecks(parseJsonArray(result.stdout));
  } catch (error) {
    return {
      status: 'unknown',
      total: 0,
      passing: 0,
      failing: 0,
      pending: 0,
      skipped: 0,
      error: error.message,
    };
  }
}

export async function resolvePrStatus(repositoryRoot, kind, headBranch, runGh = defaultRunGh) {
  const lookup = await findPrByHeadBranch(repositoryRoot, headBranch, runGh);
  const checks = await readPrChecks(repositoryRoot, lookup.pr, runGh);

  return {
    kind,
    headBranch,
    ...lookup,
    checks,
  };
}


export function implementationPrMarkersForTask(taskId) {
  return {
    summary:
      `Implementation PR for ${taskId}.`,
    plan:
      `- .forge/artifacts/${taskId}/plan-001.md`,
  };
}

export async function findImplementationPrByTask(
  repositoryRoot,
  taskId,
  runGh = defaultRunGh,
) {
  const markers =
    implementationPrMarkersForTask(taskId);

  try {
    const result = await runGh(
      repositoryRoot,
      [
        'pr',
        'list',
        '--state',
        'all',
        '--json',
        IMPLEMENTATION_TASK_PR_FIELDS,
        '--limit',
        '1000',
      ],
    );

    const candidates = parseJsonArray(
      result.stdout,
    )
      .filter((pullRequest) => {
        const body =
          String(pullRequest.body ?? '');

        const headBranch =
          String(
            pullRequest.headRefName ?? '',
          );

        return (
          normalizeGhState(
            pullRequest.baseRefName,
          ) === 'MAIN'
          && headBranch.length > 0
          && !isCompletionBranch(headBranch)
          && body.includes(markers.summary)
          && body.includes(markers.plan)
        );
      })
      .sort(
        (left, right) =>
          Number(right.number ?? 0)
          - Number(left.number ?? 0),
      );

    if (candidates.length > 1) {
      return {
        lookupState: 'ambiguous',
        pr: null,
        candidates,
      };
    }

    return {
      lookupState:
        candidates.length === 1
          ? 'resolved'
          : 'missing',
      pr: candidates[0] ?? null,
    };
  } catch (error) {
    return {
      lookupState: 'unknown',
      pr: null,
      error:
        error?.message ?? String(error),
    };
  }
}

export async function resolveImplementationPrByTask(
  repositoryRoot,
  taskId,
  runGh = defaultRunGh,
) {
  const lookup =
    await findImplementationPrByTask(
      repositoryRoot,
      taskId,
      runGh,
    );

  const checks = await readPrChecks(
    repositoryRoot,
    lookup.pr,
    runGh,
  );

  return {
    kind: 'implementation',
    headBranch:
      lookup.pr?.headRefName ?? null,
    ...lookup,
    checks,
  };
}

export function notApplicableMainDeliveryState() {
  return {
    state: 'not_applicable',
    reason: null,
    mergeCommitOid: null,
    localMain: null,
    originMain: null,
    containsMergeCommit: false,
  };
}

function mergeCommitOidFromPullRequest(
  pullRequest,
) {
  const value =
    pullRequest?.mergeCommit?.oid
    ?? pullRequest?.mergeCommitOid
    ?? null;

  const normalized =
    String(value ?? '').trim();

  return normalized || null;
}

function commandExitCode(errorOrResult) {
  const value =
    errorOrResult?.status
    ?? errorOrResult?.code
    ?? null;

  if (
    typeof value === 'number'
    && Number.isInteger(value)
  ) {
    return value;
  }

  const parsed = Number(value);

  return Number.isInteger(parsed)
    ? parsed
    : null;
}

async function runGitRead(
  repositoryRoot,
  args,
  runGit,
) {
  const result = await runGit(
    repositoryRoot,
    args,
  );

  const status =
    commandExitCode(result);

  if (
    status !== null
    && status !== 0
  ) {
    const error = new Error(
      `git ${args.join(' ')} exited with status ${status}.`,
    );

    error.status = status;
    throw error;
  }

  return String(
    result?.stdout ?? '',
  ).trim();
}

export async function readMainDeliveryState(
  repositoryRoot,
  implementationPr,
  runGit = defaultRunGit,
) {
  const pullRequest =
    implementationPr?.pr;

  if (
    !pullRequest
    || normalizeGhState(
      pullRequest.state,
    ) !== 'MERGED'
  ) {
    return notApplicableMainDeliveryState();
  }

  const mergeCommitOid =
    mergeCommitOidFromPullRequest(
      pullRequest,
    );

  if (!mergeCommitOid) {
    return {
      ...notApplicableMainDeliveryState(),
      state: 'unknown',
      reason:
        'merged_implementation_missing_merge_commit',
    };
  }

  let localMain;
  let originMain;

  try {
    localMain = await runGitRead(
      repositoryRoot,
      [
        'rev-parse',
        'main',
      ],
      runGit,
    );

    originMain = await runGitRead(
      repositoryRoot,
      [
        'rev-parse',
        'origin/main',
      ],
      runGit,
    );
  } catch (error) {
    return {
      ...notApplicableMainDeliveryState(),
      state: 'unknown',
      reason:
        'main_ref_unavailable',
      mergeCommitOid,
      error:
        error?.message ?? String(error),
    };
  }

  if (
    !localMain
    || !originMain
  ) {
    return {
      ...notApplicableMainDeliveryState(),
      state: 'unknown',
      reason:
        'main_ref_empty',
      mergeCommitOid,
      localMain,
      originMain,
    };
  }

  if (localMain !== originMain) {
    return {
      ...notApplicableMainDeliveryState(),
      state: 'stale',
      reason:
        'local_main_differs_from_origin_main',
      mergeCommitOid,
      localMain,
      originMain,
    };
  }

  try {
    await runGitRead(
      repositoryRoot,
      [
        'merge-base',
        '--is-ancestor',
        mergeCommitOid,
        'main',
      ],
      runGit,
    );
  } catch (error) {
    const exitCode =
      commandExitCode(error);

    if (exitCode === 1) {
      return {
        ...notApplicableMainDeliveryState(),
        state: 'stale',
        reason:
          'implementation_merge_not_in_main',
        mergeCommitOid,
        localMain,
        originMain,
      };
    }

    return {
      ...notApplicableMainDeliveryState(),
      state: 'unknown',
      reason:
        'implementation_ancestry_unavailable',
      mergeCommitOid,
      localMain,
      originMain,
      error:
        error?.message ?? String(error),
    };
  }

  return {
    state: 'synchronized',
    reason: null,
    mergeCommitOid,
    localMain,
    originMain,
    containsMergeCommit: true,
  };
}

function commandForPrList(headBranch) {
  return headBranch ? `gh pr list --state all --head ${headBranch}` : 'gh pr list --state all';
}

function computeCompletionBranchNextAction(taskId, completionPr, branch) {
  const targetLabel = 'completion PR';
  const target = completionPr;

  if (!target || target.lookupState === 'not_applicable') {
    return {
      action: `Inspect ${targetLabel} state manually.`,
      suggestedCommand: `gh pr list --state all --head ${branch}`,
    };
  }

  if (target.lookupState === 'unknown') {
    return {
      action: `Inspect ${targetLabel} state manually because GitHub PR data is unavailable.`,
      suggestedCommand: commandForPrList(target.headBranch ?? branch),
    };
  }

  if (!target.pr) {
    return {
      action: `Inspect or create completion PR for ${taskId}.`,
      suggestedCommand: `gh pr list --state all --head ${branch}`,
    };
  }

  const prNumber = target.pr.number;
  const prState = normalizeGhState(target.pr.state);

  if (prState === 'MERGED') {
    return {
      action: `Run post-task check for ${taskId}.`,
      suggestedCommand: `rulden task check -- --id ${taskId}`,
    };
  }

  if (prState !== 'OPEN') {
    return {
      action: `Inspect completion PR #${prNumber}; it is not open.`,
      suggestedCommand: `gh pr view ${prNumber}`,
    };
  }

  if (target.checks.status === 'pending') {
    return {
      action: `Wait for completion PR #${prNumber} checks.`,
      suggestedCommand: `rulden pr watch -- --pr ${prNumber}`,
    };
  }

  if (target.checks.status === 'failing') {
    return {
      action: `Inspect failing checks on completion PR #${prNumber}.`,
      suggestedCommand: `gh pr checks ${prNumber}`,
    };
  }

  if (target.checks.status === 'unknown') {
    return {
      action: `Inspect checks on completion PR #${prNumber}; check data is unavailable.`,
      suggestedCommand: `rulden pr watch -- --pr ${prNumber}`,
    };
  }

  if (normalizeGhState(target.pr.mergeable) !== 'MERGEABLE') {
    return {
      action: `Inspect mergeability for completion PR #${prNumber}.`,
      suggestedCommand: `gh pr view ${prNumber}`,
    };
  }

  return {
    action: `Merge completion PR #${prNumber} for ${taskId}.`,
    suggestedCommand:
      renderPrOperatorCommand(
        "merge-completion",
        {
          pr: prNumber,
          id: taskId,
          branch,
        },
      ),
  };
}

export function computePrStatusNextAction(status) {
  const taskId = status.taskId;
  const branch =
    status.lifecycleStatus.git.branch;

  if (!taskId) {
    return {
      action:
        'Define the next task.',
      suggestedCommand:
        'rulden task new --id TASK-XXXX --title "Task title"',
    };
  }

  if (isCompletionBranch(branch)) {
    return computeCompletionBranchNextAction(
      taskId,
      status.completionPr,
      branch,
    );
  }

  if (status.taskStatus !== 'ready_for_pr') {
    return {
      action:
        `Follow rulden next for ${taskId}.`,
      suggestedCommand:
        'rulden next',
    };
  }

  if (!status.lifecycleStatus.git.clean) {
    return {
      action:
        'Review or clean local changes before remote PR actions.',
      suggestedCommand:
        'git status --short --branch',
    };
  }

  const implementationInspection =
    `gh pr list --state all --search "${taskId}"`;

  if (branch !== 'main') {
    const target =
      status.implementationPr;

    if (
      !target
      || target.lookupState
        === 'not_applicable'
    ) {
      return {
        action:
          `Inspect implementation PR state for ${taskId}.`,
        suggestedCommand:
          implementationInspection,
      };
    }

    if (
      target.lookupState === 'unknown'
      || target.lookupState === 'ambiguous'
    ) {
      return {
        action:
          `Inspect implementation PR state manually for ${taskId}; discovery is ${target.lookupState}.`,
        suggestedCommand:
          commandForPrList(
            target.headBranch,
          ),
      };
    }

    if (target.lookupState === 'missing') {
      return {
        action:
          `Create implementation PR for ${taskId}.`,
        suggestedCommand:
          renderPrOperatorCommand(
            'create-implementation',
            {
              id: taskId,
              title:
                `${taskId}: Implementation`,
              branch,
            },
          ),
      };
    }

    const prState =
      normalizeGhState(
        target.pr?.state,
      );

    const prNumber =
      target.pr?.number;

    if (prState === 'MERGED') {
      return {
        action:
          `Switch to synchronized main and continue completion flow for ${taskId}.`,
        suggestedCommand:
          'git switch main && git pull --ff-only origin main && rulden pr status',
      };
    }

    if (prState !== 'OPEN') {
      return {
        action:
          `Inspect implementation PR #${prNumber}; it is not open.`,
        suggestedCommand:
          `gh pr view ${prNumber}`,
      };
    }

    if (target.checks.status === 'pending') {
      return {
        action:
          `Wait for implementation PR #${prNumber} checks.`,
        suggestedCommand:
          `rulden pr watch -- --pr ${prNumber}`,
      };
    }

    if (target.checks.status === 'failing') {
      return {
        action:
          `Inspect failing checks on implementation PR #${prNumber}.`,
        suggestedCommand:
          `gh pr checks ${prNumber}`,
      };
    }

    if (target.checks.status === 'unknown') {
      return {
        action:
          `Inspect checks on implementation PR #${prNumber}; check data is unavailable.`,
        suggestedCommand:
          `rulden pr watch -- --pr ${prNumber}`,
      };
    }

    if (
      normalizeGhState(
        target.pr?.mergeable,
      ) !== 'MERGEABLE'
    ) {
      return {
        action:
          `Inspect mergeability for implementation PR #${prNumber}.`,
        suggestedCommand:
          `gh pr view ${prNumber}`,
      };
    }

    return {
      action:
        `Merge implementation PR #${prNumber} for ${taskId}.`,
      suggestedCommand:
        renderPrOperatorCommand(
          'merge-implementation',
          {
            pr: prNumber,
            id: taskId,
            branch:
              target.headBranch,
          },
        ),
    };
  }

  const implementation =
    status.implementationPr;

  if (
    !implementation
    || implementation.lookupState
      === 'not_applicable'
  ) {
    return {
      action:
        `Inspect implementation delivery for ${taskId}; no positive implementation evidence is available.`,
      suggestedCommand:
        implementationInspection,
    };
  }

  if (
    implementation.lookupState
      === 'unknown'
    || implementation.lookupState
      === 'ambiguous'
  ) {
    return {
      action:
        `Inspect implementation delivery for ${taskId}; discovery is ${implementation.lookupState}.`,
      suggestedCommand:
        implementationInspection,
    };
  }

  if (
    implementation.lookupState
      === 'missing'
  ) {
    return {
      action:
        `Inspect implementation delivery for ${taskId}; no matching implementation PR was found.`,
      suggestedCommand:
        implementationInspection,
    };
  }

  const implementationState =
    normalizeGhState(
      implementation.pr?.state,
    );

  const implementationNumber =
    implementation.pr?.number;

  if (implementationState === 'OPEN') {
    if (
      implementation.checks.status
        === 'pending'
    ) {
      return {
        action:
          `Wait for implementation PR #${implementationNumber} checks.`,
        suggestedCommand:
          `rulden pr watch -- --pr ${implementationNumber}`,
      };
    }

    if (
      implementation.checks.status
        === 'failing'
    ) {
      return {
        action:
          `Inspect failing checks on implementation PR #${implementationNumber}.`,
        suggestedCommand:
          `gh pr checks ${implementationNumber}`,
      };
    }

    if (
      implementation.checks.status
        === 'unknown'
    ) {
      return {
        action:
          `Inspect checks on implementation PR #${implementationNumber}; check data is unavailable.`,
        suggestedCommand:
          `rulden pr watch -- --pr ${implementationNumber}`,
      };
    }

    if (
      normalizeGhState(
        implementation.pr?.mergeable,
      ) !== 'MERGEABLE'
    ) {
      return {
        action:
          `Inspect mergeability for implementation PR #${implementationNumber}.`,
        suggestedCommand:
          `gh pr view ${implementationNumber}`,
      };
    }

    return {
      action:
        `Switch to implementation branch ${implementation.headBranch} before merging PR #${implementationNumber}.`,
      suggestedCommand:
        `git switch ${implementation.headBranch} && rulden pr status`,
    };
  }

  if (implementationState !== 'MERGED') {
    return {
      action:
        `Inspect implementation PR #${implementationNumber}; it was not merged.`,
      suggestedCommand:
        `gh pr view ${implementationNumber}`,
    };
  }

  const delivery =
    status.mainDelivery;

  if (
    !delivery
    || delivery.state === 'not_applicable'
    || delivery.state === 'unknown'
  ) {
    return {
      action:
        `Inspect synchronized main and implementation merge evidence for ${taskId}.`,
      suggestedCommand:
        `gh pr view ${implementationNumber}`,
    };
  }

  if (delivery.state === 'stale') {
    if (
      delivery.reason
        === 'local_main_differs_from_origin_main'
    ) {
      return {
        action:
          `Synchronize local main before starting completion for ${taskId}.`,
        suggestedCommand:
          'git pull --ff-only origin main && rulden pr status',
      };
    }

    return {
      action:
        `Inspect main history; implementation merge ${delivery.mergeCommitOid} is not established in main.`,
      suggestedCommand:
        'git log --oneline --decorate --graph --all -n 30',
    };
  }

  if (
    delivery.state !== 'synchronized'
    || !delivery.containsMergeCommit
  ) {
    return {
      action:
        `Inspect synchronized main before starting completion for ${taskId}.`,
      suggestedCommand:
        'git status --short --branch',
    };
  }

  const completion =
    status.completionPr;

  if (
    !completion
    || completion.lookupState
      === 'not_applicable'
  ) {
    return {
      action:
        `Inspect completion PR state for ${taskId}.`,
      suggestedCommand:
        commandForPrList(
          completionBranchForTask(taskId),
        ),
    };
  }

  if (
    completion.lookupState === 'unknown'
    || completion.lookupState
      === 'ambiguous'
  ) {
    return {
      action:
        `Inspect completion PR state manually for ${taskId}; discovery is ${completion.lookupState}.`,
      suggestedCommand:
        commandForPrList(
          completionBranchForTask(taskId),
        ),
    };
  }

  if (completion.lookupState === 'missing') {
    return {
      action:
        `Create completion PR for ${taskId}.`,
      suggestedCommand:
        renderPrOperatorCommand(
          'create-completion',
          {
            id: taskId,
            branch:
              completionBranchForTask(taskId),
          },
        ),
    };
  }

  const completionState =
    normalizeGhState(
      completion.pr?.state,
    );

  const completionNumber =
    completion.pr?.number;

  if (completionState === 'MERGED') {
    return {
      action:
        `Run post-task check for ${taskId}.`,
      suggestedCommand:
        `rulden task check -- --id ${taskId}`,
    };
  }

  if (completionState !== 'OPEN') {
    return {
      action:
        `Inspect completion PR #${completionNumber}; it is not open.`,
      suggestedCommand:
        `gh pr view ${completionNumber}`,
    };
  }

  if (completion.checks.status === 'pending') {
    return {
      action:
        `Wait for completion PR #${completionNumber} checks.`,
      suggestedCommand:
        `rulden pr watch -- --pr ${completionNumber}`,
    };
  }

  if (completion.checks.status === 'failing') {
    return {
      action:
        `Inspect failing checks on completion PR #${completionNumber}.`,
      suggestedCommand:
        `gh pr checks ${completionNumber}`,
    };
  }

  if (completion.checks.status === 'unknown') {
    return {
      action:
        `Inspect checks on completion PR #${completionNumber}; check data is unavailable.`,
      suggestedCommand:
        `rulden pr watch -- --pr ${completionNumber}`,
    };
  }

  if (
    normalizeGhState(
      completion.pr?.mergeable,
    ) !== 'MERGEABLE'
  ) {
    return {
      action:
        `Inspect mergeability for completion PR #${completionNumber}.`,
      suggestedCommand:
        `gh pr view ${completionNumber}`,
    };
  }

  return {
    action:
      `Merge completion PR #${completionNumber} for ${taskId}.`,
    suggestedCommand:
      renderPrOperatorCommand(
        'merge-completion',
        {
          pr: completionNumber,
          id: taskId,
          branch:
            completionBranchForTask(taskId),
        },
      ),
  };
}

function formatChecks(checks) {
  if (!checks || checks.status === 'not_applicable') {
    return 'not applicable';
  }

  if (checks.status === 'unknown') {
    return `unknown (${checks.error ?? 'check data unavailable'})`;
  }

  if (checks.status === 'none') {
    return 'none';
  }

  return `${checks.status} (${checks.passing} passing, ${checks.failing} failing, ${checks.pending} pending, ${checks.skipped} skipped)`;
}

function renderMainDelivery(
  lines,
  delivery,
) {
  lines.push('Implementation delivery on main:');

  if (
    !delivery
    || delivery.state === 'not_applicable'
  ) {
    lines.push('- State: not applicable');
    lines.push('');
    return;
  }

  lines.push(
    `- State: ${delivery.state}`,
  );

  if (delivery.reason) {
    lines.push(
      `- Reason: ${delivery.reason}`,
    );
  }

  if (delivery.mergeCommitOid) {
    lines.push(
      `- Merge commit: ${delivery.mergeCommitOid}`,
    );
  }

  if (delivery.localMain) {
    lines.push(
      `- Local main: ${delivery.localMain}`,
    );
  }

  if (delivery.originMain) {
    lines.push(
      `- Origin main: ${delivery.originMain}`,
    );
  }

  lines.push(
    `- Merge present in main: ${Boolean(delivery.containsMergeCommit)}`,
  );

  lines.push('');
}

function renderPrSection(lines, label, prStatus) {
  lines.push(`${label}:`);
  lines.push(`- Head branch: ${prStatus.headBranch ?? '(not applicable)'}`);

  if (
    prStatus.lookupState === 'unknown'
    || prStatus.lookupState === 'ambiguous'
  ) {
    const detail =
      prStatus.lookupState === 'ambiguous'
        ? `${prStatus.candidates?.length ?? 0} matching pull requests`
        : prStatus.error
          ?? 'GitHub PR data unavailable';

    lines.push(
      `- State: ${prStatus.lookupState} (${detail})`,
    );

    lines.push('');
    return;
  }

  if (!prStatus.pr) {
    lines.push(`- State: ${prStatus.lookupState === 'missing' ? 'missing' : 'not applicable'}`);
    lines.push('');
    return;
  }

  lines.push(`- State: ${String(prStatus.pr.state ?? 'unknown').toLowerCase()}`);
  lines.push(`- PR: #${prStatus.pr.number} ${prStatus.pr.title ?? ''}`.trim());
  lines.push(`- URL: ${prStatus.pr.url ?? '(unknown)'}`);
  lines.push(`- Base: ${prStatus.pr.baseRefName ?? '(unknown)'}`);
  lines.push(`- Mergeable: ${prStatus.pr.mergeable ?? '(unknown)'}`);
  lines.push(`- Checks: ${formatChecks(prStatus.checks)}`);
  lines.push('');
}

export function renderPrStatus(status) {
  const nextAction = status.nextAction ?? computePrStatusNextAction(status);
  const lines = [];

  lines.push('Rulden PR Status');
  lines.push('');
  lines.push('Current state:');
  lines.push(`- Branch: ${status.lifecycleStatus.git.branch}`);
  lines.push(`- Working tree: ${status.lifecycleStatus.git.clean ? 'clean' : 'dirty'}`);
  lines.push(`- Active task: ${status.activeTaskId ?? status.lifecycleStatus.taskBoard?.activeTaskId ?? 'none'}`);
  lines.push(`- Workflow task: ${status.taskId ?? 'none'}`);
  lines.push(`- Task status: ${status.taskStatus ?? 'none'}`);
  lines.push('');

  renderPrSection(lines, 'Implementation PR', status.implementationPr);
  renderMainDelivery(lines, status.mainDelivery);
  renderPrSection(lines, 'Completion PR', status.completionPr);

  lines.push('Next recommended action:');
  lines.push(`- ${nextAction.action}`);
  lines.push('');
  lines.push('Suggested command:');
  lines.push(nextAction.suggestedCommand);

  return `${lines.join('\n')}\n`;
}

export async function collectPrStatus(options = {}) {
  const repositoryRoot = path.resolve(
    options.repositoryRoot
      ?? defaultRepositoryRoot,
  );

  const lifecycleStatus =
    options.lifecycleStatus
    ?? await collectLifecycleStatus({
      repositoryRoot,
      runGit: options.runGit,
    });

  const activeTaskId =
    lifecycleStatus.taskBoard.activeTaskId;

  const branch =
    lifecycleStatus.git.branch;

  const completionBranchTaskId =
    taskIdFromCompletionBranch(branch);

  const taskId =
    activeTaskId
    ?? completionBranchTaskId;

  let taskStatus =
    extractTaskStatusFromLifecycleStatus(
      lifecycleStatus,
    );

  if (
    !taskStatus
    && completionBranchTaskId
  ) {
    taskStatus =
      await readTaskContractStatus(
        repositoryRoot,
        completionBranchTaskId,
      )
      ?? 'completed';
  }

  const runGh =
    options.runGh
    ?? defaultRunGh;

  const runGit =
    options.runGit
    ?? defaultRunGit;

  let implementationPr =
    notApplicablePrStatus(
      'implementation',
    );

  let completionPr =
    notApplicablePrStatus(
      'completion',
      taskId
        ? completionBranchForTask(taskId)
        : null,
    );

  let mainDelivery =
    notApplicableMainDeliveryState();

  if (completionBranchTaskId) {
    completionPr =
      await resolvePrStatus(
        repositoryRoot,
        'completion',
        branch,
        runGh,
      );
  } else if (
    taskId
    && taskStatus === 'ready_for_pr'
  ) {
    if (branch === 'main') {
      implementationPr =
        await resolveImplementationPrByTask(
          repositoryRoot,
          taskId,
          runGh,
        );

      mainDelivery =
        await readMainDeliveryState(
          repositoryRoot,
          implementationPr,
          runGit,
        );
    } else {
      implementationPr =
        await resolvePrStatus(
          repositoryRoot,
          'implementation',
          branch,
          runGh,
        );
    }

    completionPr =
      await resolvePrStatus(
        repositoryRoot,
        'completion',
        completionBranchForTask(taskId),
        runGh,
      );
  }

  const status = {
    repositoryRoot,
    lifecycleStatus,
    activeTaskId,
    completionBranchTaskId,
    taskId,
    taskStatus,
    implementationPr,
    mainDelivery,
    completionPr,
  };

  return {
    ...status,
    nextAction:
      computePrStatusNextAction(status),
  };
}

export function renderHelp() {
  return [
    'Rulden PR Status',
    '',
    'Usage:',
    '  rulden pr status',
    '  rulden pr status --help',
    '',
    'Options:',
    '  --repo-root PATH',
  ].join('\n');
}


function parseArgs(argv) {
  const options = {
    repositoryRoot: defaultRepositoryRoot,
  };

  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];

    if (arg === '--repo-root') {
      options.repositoryRoot = argv[index + 1];
      index += 1;
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }

  return options;
}

export async function main(argv = process.argv.slice(2), options = {}) {
  if (isExplicitHelp(argv)) {
    return writeHelp(
      renderHelp(),
      options.stdout ?? process.stdout,
    );
  }

  const parsed = parseArgs(argv);
  const status = await collectPrStatus({
    ...options,
    repositoryRoot: parsed.repositoryRoot,
  });

  process.stdout.write(renderPrStatus(status));

  return CLI_EXIT_SUCCESS;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
