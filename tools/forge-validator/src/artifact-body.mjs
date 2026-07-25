export const artifactScaffoldPlaceholder =
  'Replace this section with task-specific evidence before committing final work.';

export function shouldValidateArtifactBody(taskId) {
  if (typeof taskId !== 'string') {
    return false;
  }

  const match = /^TASK-(\d+)$/.exec(taskId);

  if (!match) {
    return false;
  }

  return Number(match[1]) >= 79;
}

export function validateArtifactBody({
  body,
  taskId,
  artifactType,
}) {
  if (typeof body !== 'string' || body.trim() === '') {
    throw new Error(
      'Artifact body must contain non-whitespace Markdown content.',
    );
  }

  if (/^---(?:\r?\n|$)/.test(body.trimStart())) {
    throw new Error(
      'Body file must contain Markdown body content only, not YAML front matter.',
    );
  }

  if (body.includes(artifactScaffoldPlaceholder)) {
    throw new Error(
      'Artifact body still contains the canonical scaffold placeholder.',
    );
  }

  if (
    shouldValidateArtifactBody(taskId)
    && typeof artifactType === 'string'
  ) {
    const artifactTypeLabel = artifactType.replaceAll('_', ' ');
    const scaffoldSummary =
      `Scaffolded ${artifactTypeLabel} for ${taskId}.`;

    if (body.includes(scaffoldSummary)) {
      throw new Error(
        'Artifact body still contains the canonical scaffold summary.',
      );
    }
  }

  return body;
}
