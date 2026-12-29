import { describe, it, expect, beforeEach, afterEach, beforeAll } from 'vitest';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const destDir = path.join(__dirname, 'dest-dir');

beforeEach(() => {
  if (fs.existsSync(destDir)) {
    fs.rmSync(destDir, { recursive: true });
  }
  fs.mkdirSync(destDir, { recursive: true });
});

afterEach(() => {
  try {
    fs.rmSync(destDir, { recursive: true, force: true });
  } catch {
    // ignore cleanup failures
  }
});

describe('firefox profile command line interface (CLI)', function () {
  describe('when called with -h or --help', function () {
    ['-h', '--help'].forEach((flag) => {
      it(`should display the usage help message with ${flag}`, async function () {
        const { stdout } = await execAsync('./lib/cli.js ' + flag);
        expect(stdout.substr(0, 6)).toBe('usage:');
      });
    });
  });

  describe('when called with -o or --output flag', function () {
    it('should create an empty profile in the output folder', async function () {
      await execAsync(`./lib/cli.js -e ./test/extensions/jetpack-extension.xpi -o ${destDir}`);
      expect(fs.existsSync(destDir)).toBe(true);
      expect(
        fs.statSync(path.join(destDir, 'extensions')).isDirectory()
      ).toBe(true);
    });
  });

  describe('when called with -c or --copy param', function () {
    it('should copy an existing profile folder', async function () {
      await execAsync(`./lib/cli.js -c ./test/empty-profile -o ${destDir}`);
      expect(fs.existsSync(path.join(destDir, 'empty.file'))).toBe(true);
      expect(fs.existsSync(path.join(destDir, '.parentlock'))).toBe(false);
    });
  });

  describe('when called with -b or --base64', function () {
    const outputFilePath = path.join(destDir, 'emptyProfile.prof');

    beforeAll(async function () {
      if (fs.existsSync(outputFilePath)) {
        await fs.promises.unlink(outputFilePath);
      }
    });

    it('should write to stdout the base64 zipped representation of the profile if no value is specified', async function () {
      const { stdout } = await execAsync('./lib/cli.js -b');
      expect(stdout.trim()).toEqual('UEsFBgAAAAAAAAAAAAAAAAAAAAAAAA==');
    });

    it('should write to a file the base64 zipped representation of the profile if a file_path is specified', async function () {
      await execAsync(`./lib/cli.js -b ${outputFilePath}`);
      expect(fs.existsSync(outputFilePath)).toBe(true);
      const fileContent = fs.readFileSync(outputFilePath, { encoding: 'utf8' });
      expect(fileContent).toEqual('UEsFBgAAAAAAAAAAAAAAAAAAAAAAAA==');
    });
  });
});
