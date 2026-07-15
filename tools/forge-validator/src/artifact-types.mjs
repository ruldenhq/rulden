const definitions = {
  plan: {
    canonicalSelector: 'plan',
    aliases: [],
    fileName: 'plan-001.md',
    artifactType: 'plan',
    producingRole: 'planner',
    outcome: 'READY_FOR_APPROVAL',
    inputArtifacts: [],
    title: 'Plan',
  },
  'build-report': {
    canonicalSelector: 'build-report',
    aliases: ['build_report'],
    fileName: 'build-report-001.md',
    artifactType: 'build_report',
    producingRole: 'builder',
    outcome: 'READY_FOR_TEST',
    inputArtifacts: ['plan-001.md'],
    title: 'Build Report',
  },
  'test-report': {
    canonicalSelector: 'test-report',
    aliases: ['test_report'],
    fileName: 'test-report-001.md',
    artifactType: 'test_report',
    producingRole: 'tester',
    outcome: 'PASS',
    inputArtifacts: [
      'plan-001.md',
      'build-report-001.md',
    ],
    title: 'Test Report',
  },
  'review-report': {
    canonicalSelector: 'review-report',
    aliases: ['review_report'],
    fileName: 'review-report-001.md',
    artifactType: 'review_report',
    producingRole: 'reviewer',
    outcome: 'ACCEPT',
    inputArtifacts: [
      'plan-001.md',
      'build-report-001.md',
      'test-report-001.md',
    ],
    title: 'Review Report',
  },
};

export const canonicalArtifactTypeSelectors =
  Object.freeze(Object.keys(definitions));

export const legacyArtifactTypeAliases = Object.freeze(
  canonicalArtifactTypeSelectors.flatMap(
    (selector) => definitions[selector].aliases,
  ),
);

const selectorToCanonical = new Map();

for (const canonicalSelector of canonicalArtifactTypeSelectors) {
  selectorToCanonical.set(
    canonicalSelector,
    canonicalSelector,
  );

  for (const alias of definitions[canonicalSelector].aliases) {
    selectorToCanonical.set(
      alias,
      canonicalSelector,
    );
  }
}

export const artifactTypes = Object.freeze(
  Object.fromEntries(
    [...selectorToCanonical.entries()].map(
      ([selector, canonicalSelector]) => [
        selector,
        definitions[canonicalSelector],
      ],
    ),
  ),
);

export function normalizeArtifactTypeSelector(selector) {
  if (
    typeof selector !== 'string'
    || !selectorToCanonical.has(selector)
  ) {
    throw new Error(
      [
        'Artifact type must be one of:',
        canonicalArtifactTypeSelectors.join(', '),
        `Legacy aliases: ${legacyArtifactTypeAliases.join(', ')}.`,
      ].join(' '),
    );
  }

  return selectorToCanonical.get(selector);
}

export function resolveArtifactType(selector) {
  const canonicalSelector =
    normalizeArtifactTypeSelector(selector);

  return definitions[canonicalSelector];
}
