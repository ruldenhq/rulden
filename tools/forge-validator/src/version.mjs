import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const srcDir = path.dirname(fileURLToPath(import.meta.url));

export const packageJsonPath = path.resolve(
  srcDir,
  '..',
  'package.json',
);

export function readPackageMetadata(
  metadataPath = packageJsonPath,
) {
  let source;

  try {
    source = fs.readFileSync(metadataPath, 'utf8');
  } catch (error) {
    throw new Error(
      `Unable to read Rulden package metadata: ${metadataPath}`,
      {
        cause: error,
      },
    );
  }

  let metadata;

  try {
    metadata = JSON.parse(source);
  } catch (error) {
    throw new Error(
      `Rulden package metadata is not valid JSON: ${metadataPath}`,
      {
        cause: error,
      },
    );
  }

  return metadata;
}

export function readPackageVersion(
  metadataPath = packageJsonPath,
) {
  const metadata = readPackageMetadata(metadataPath);
  const version = metadata.version;

  if (
    typeof version !== 'string'
    || !/^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/.test(version)
  ) {
    throw new Error(
      `Rulden package metadata has an invalid version: ${String(version)}`,
    );
  }

  return version;
}
