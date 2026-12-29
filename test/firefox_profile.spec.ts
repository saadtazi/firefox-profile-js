import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { promisify } from 'util';
import FirefoxProfile from '../lib/firefox_profile.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const destDir = path.join(__dirname, 'dest-dir');
const brandNewProfileExpectedZip = 'UEsFBgAAAAAAAAAAAAAAAAAAAAAAAA==';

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

describe('firefox_profile', function () {
  let fp: any;

  beforeEach(function () {
    fp = new FirefoxProfile({});
  });

  afterEach(async function () {
    if (fp && fp.deleteDir) {
      await fp.deleteDir();
    }
  });

  describe('#constructor', function () {
    it('without parameter, a temp folder will be created', function () {
      expect(fs.statSync(fp.profileDir).isDirectory()).toBe(true);
    });

    it('with string parameter, lock files should not be copied over', function () {
      const fp = new FirefoxProfile(path.join(__dirname, 'empty-profile'));
      expect(path.basename(fp.profileDir).slice(0, 5)).toBe('copy-');
      expect(fs.statSync(fp.profileDir).isDirectory()).toBe(true);
      ['.parentlock', 'lock', 'parent.lock'].forEach((lockFile) => {
        expect(fs.existsSync(path.join(fp.profileDir, lockFile))).toBe(false);
      });
      expect(fs.existsSync(path.join(fp.profileDir, 'empty.file'))).toBe(true);
    });

    it('should copy the profile into destinationDirectory if specified', function () {
      const fp = new FirefoxProfile({
        profileDirectory: path.join(__dirname, 'empty-profile'),
        destinationDirectory: destDir,
      });
      expect(fp.profileDir).toBe(destDir);
      expect(fs.statSync(fp.profileDir).isDirectory()).toBe(true);
      ['.parentlock', 'lock', 'parent.lock'].forEach((lockFile) => {
        expect(fs.existsSync(path.join(fp.profileDir, lockFile))).toBe(false);
      });
      expect(fs.existsSync(path.join(fp.profileDir, 'empty.file'))).toBe(true);
    });
  });

  describe('#Firefox.copy', function () {
    it('should copy successfully using promise-first approach', async function () {
      const fp = await FirefoxProfile.copy(path.join(__dirname, 'empty-profile'));
      expect(fs.statSync(fp.profileDir).isDirectory()).toBe(true);
      ['.parentlock', 'lock', 'parent.lock'].forEach((lockFile) => {
        expect(fs.existsSync(path.join(fp.profileDir, lockFile))).toBe(false);
      });
      expect(fs.existsSync(path.join(fp.profileDir, 'empty.file'))).toBe(true);
      await fp.deleteDir();
    });

    it('should return an error if no profileDirectory is provided (promise)', async function () {
      await expect(FirefoxProfile.copy({ noProfileDirectory: true })).rejects.toBeInstanceOf(Error);
    });

    it('should support callback-based usage', async function () {
      await new Promise<void>((resolve, reject) => {
        FirefoxProfile.copy(path.join(__dirname, 'empty-profile'), (err, profile) => {
          try {
            expect(err).toBeNull();
            expect(profile).toBeDefined();
            profile?.deleteDir(() => resolve());
          } catch (e) {
            reject(e);
          }
        });
      });
    });
  });

  describe('#Firefox.copyFromUserProfile', function () {
    it('should copy successfully using promise-first approach', async function () {
      const fp = await FirefoxProfile.copyFromUserProfile({
        userProfilePath: __dirname,
        name: 'default',
      });
      expect(fs.statSync(fp.profileDir).isDirectory()).toBe(true);
      ['.parentlock', 'lock', 'parent.lock'].forEach((lockFile) => {
        expect(fs.existsSync(path.join(fp.profileDir, lockFile))).toBe(false);
      });
      expect(fs.existsSync(path.join(fp.profileDir, 'empty.file'))).toBe(true);
      await fp.deleteDir();
    });

    it('should support callback-based usage', async function () {
      await new Promise<void>((resolve, reject) => {
        FirefoxProfile.copyFromUserProfile({ userProfilePath: __dirname, name: 'default' }, (err, profile) => {
          try {
            expect(err).toBeNull();
            expect(profile).toBeDefined();
            profile?.deleteDir(() => resolve());
          } catch (e) {
            reject(e);
          }
        });
      });
    });
  });

  describe('#setPreference', function () {
    it('should correctly store string values', function () {
      fp.setPreference('test.string.value', 'test string value');
      expect(fp.defaultPreferences).toHaveProperty('test.string.value', '"test string value"');
    });

    it('should escape quotes, backslashes, and newlines in string values', function () {
      fp.setPreference('test.quoted.value', '"bar"');
      fp.setPreference('test.json.value', '{"a": "1", "b": "2"}');
      fp.setPreference('test.backslash.value', 'C:\\Users\\test');
      fp.setPreference('test.multiline.value', 'line1\nline2\nline3');

      expect(fp.defaultPreferences).toHaveProperty('test.quoted.value', '"\\"bar\\""');
      expect(fp.defaultPreferences).toHaveProperty('test.json.value', '"{\\"a\\": \\"1\\", \\"b\\": \\"2\\"}"');
      expect(fp.defaultPreferences).toHaveProperty('test.backslash.value', '"C:\\\\Users\\\\test"');
      expect(fp.defaultPreferences).toHaveProperty('test.multiline.value', '"line1\\nline2\\nline3"');

      fp.updatePreferences();
      const userPrefsContent = fs.readFileSync(fp.userPrefs, 'utf8');
      expect(userPrefsContent).toContain('user_pref("test.quoted.value", "\\"bar\\"");\n');
      expect(userPrefsContent).toContain('user_pref("test.json.value", "{\\"a\\": \\"1\\", \\"b\\": \\"2\\"}");\n');
      expect(userPrefsContent).toContain('user_pref("test.backslash.value", "C:\\\\Users\\\\test");\n');
      expect(userPrefsContent).toContain('user_pref("test.multiline.value", "line1\\nline2\\nline3");\n');
    });

    it('should round-trip escaped string preferences when copying an existing profile', function () {
      fp.setPreference('test.quoted.value', '"bar"');
      fp.setPreference('test.json.value', '{"a": "1", "b": "2"}');
      fp.updatePreferences();

      const copied = new FirefoxProfile(fp.profileDir);
      try {
        expect(copied.defaultPreferences).toHaveProperty('test.quoted.value', '"\\"bar\\""');
        expect(copied.defaultPreferences).toHaveProperty('test.json.value', '"{\\"a\\": \\"1\\", \\"b\\": \\"2\\"}"');
      } finally {
        copied.deleteDir();
      }
    });

    it('should correctly store boolean values', function () {
      fp.setPreference('test.true.boolean', true);
      fp.setPreference('test.false.boolean', false);
      expect(fp.defaultPreferences).toHaveProperty('test.true.boolean', 'true');
      expect(fp.defaultPreferences).toHaveProperty('test.false.boolean', 'false');
    });

    it('should correctly store integer values', function () {
      fp.setPreference('test.int.value', 42);
      expect(fp.defaultPreferences).toHaveProperty('test.int.value', '42');
    });
  });

  describe('#setProxy', function () {
    it('should allow to set manual proxy', function () {
      fp.setProxy({
        proxyType: 'manual',
        httpProxy: 'http-proxy-server:8080',
      });
      expect(fp.defaultPreferences).toHaveProperty('network.proxy.type', '1');
      expect(fp.defaultPreferences).toHaveProperty('network.proxy.http', '"http-proxy-server"');
    });
  });

  describe('#encoded', function () {
    let spy: any;

    beforeEach(function () {
      spy = vi.spyOn(fp, 'updatePreferences');
    });
    afterEach(function () {
      spy.mockRestore();
    });

    it('should work with a brand new profile (promise)', async function () {
      const zippedProfileString = await fp.encoded();
      expect(zippedProfileString).toEqual(brandNewProfileExpectedZip);
    });

    it('should support callback-based usage', async function () {
      await new Promise<void>((resolve, reject) => {
        fp.encoded((err: any, base64: string) => {
          try {
            expect(err).toBeNull();
            expect(base64).toEqual(brandNewProfileExpectedZip);
            resolve();
          } catch (e) {
            reject(e);
          }
        });
      });
    });
  });

  describe('#_addonDetails', function () {
    const getAddonDetails = (p: string) => fp._addonDetails(p);

    it('should correctly retrieve addon details', async function () {
      const extDetails: any = await new Promise((resolve) => fp._addonDetails(path.join(__dirname, 'extensions/test.no-namespace-template.xpi'), (err: any, d: any) => resolve(d)));
      expect(extDetails.id).toBe('no-namespace@test.test');
    });
  });

  describe('#addExtension', function () {
    it('should unzip extensions in profile folder', async function () {
      await fp.addExtension(path.join(__dirname, 'extensions/png-extension.xpi'));
      const extensionDir = path.join(fp.profileDir, 'extensions', 'id@test.test');
      expect(fs.statSync(extensionDir).isDirectory()).toBe(true);
    });

    it('should support callback-based usage', async function () {
      await new Promise<void>((resolve, reject) => {
        fp.addExtension(path.join(__dirname, 'extensions/png-extension.xpi'), (err: any, details: any) => {
          try {
            expect(err).toBeNull();
            expect(details.id).toBe('id@test.test');
            resolve();
          } catch (e) {
            reject(e);
          }
        });
      });
    });
  });

  describe('#deleteDir', function () {
    it('should delete profile dir', async function () {
      expect(fs.existsSync(fp.path())).toBe(true);
      await fp.deleteDir();
      expect(fs.existsSync(fp.path())).toBe(false);
    });
  });
});
