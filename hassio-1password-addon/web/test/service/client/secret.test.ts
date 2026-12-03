import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { Logger } from '@/service/client/logger';
import { SecretHelper } from '@/service/client/secret';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/service/client/logger', () => ({ logger: {} }));

const mockLogger = {
  debug: vi.fn(),
  info: vi.fn()
} as unknown as Logger;

describe('SecretHelper', () => {
  let configDir: string;
  let helper: SecretHelper;

  const write = async (path: string, content: string) => {
    const fullPath = join(configDir, path);
    await mkdir(join(fullPath, '..'), { recursive: true });
    await writeFile(fullPath, content);
  };

  beforeEach(async () => {
    configDir = await mkdtemp(join(tmpdir(), 'ha-config-'));
    helper = new SecretHelper(configDir, mockLogger);
  });

  afterEach(async () => {
    await rm(configDir, { recursive: true, force: true });
  });

  describe('scanForSecrets', () => {
    it('collects !secret references from YAML files in nested folders', async () => {
      await write('configuration.yaml', 'api_key: !secret top_level\n');
      await write(
        'packages/lights/hue.yaml',
        'token: !secret nested\nother: !secret top_level\n'
      );

      const secrets = await helper.scanForSecrets();

      expect(secrets.sort()).toEqual(['nested', 'top_level']);
    });

    it('includes keys already defined in secrets.yaml', async () => {
      await write('configuration.yaml', 'api_key: !secret referenced\n');
      await write('secrets.yaml', 'referenced: abc\naddon_only: xyz\n');

      const secrets = await helper.scanForSecrets();

      expect(secrets.sort()).toEqual(['addon_only', 'referenced']);
    });

    it('skips hidden folders such as .storage', async () => {
      await write('configuration.yaml', 'api_key: !secret visible\n');
      await write('.storage/internal.yaml', 'token: !secret hidden\n');

      const secrets = await helper.scanForSecrets();

      expect(secrets).toEqual(['visible']);
    });

    it('ignores files that are not .yaml', async () => {
      await write('configuration.yaml', 'api_key: !secret visible\n');
      await write('notes.yml', 'token: !secret yml_extension\n');
      await write('readme.txt', 'token: !secret text_file\n');

      const secrets = await helper.scanForSecrets();

      expect(secrets).toEqual(['visible']);
    });

    it('returns an empty list for an empty config folder', async () => {
      expect(await helper.scanForSecrets()).toEqual([]);
    });
  });
});
