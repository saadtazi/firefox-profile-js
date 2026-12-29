import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { promisify } from 'util';
import FirefoxProfile from '../lib/firefox_profile.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const destDir = path.join(__dirname, 'dest-dir');
const brandNewProfileExpectedZip = 'UEsFBgAAAAAAAAAAAAAAAAAAAAAAAA==';

const copy = promisify(FirefoxProfile.copy);
const copyFromUserProfile = promisify(FirefoxProfile.copyFromUserProfile);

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
      await promisify(fp.deleteDir.bind(fp))();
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
    it('lock files should not be copied over', async function () {
      const fp = await copy(path.join(__dirname, 'empty-profile'));
      expect(fs.statSync(fp.profileDir).isDirectory()).toBe(true);
      ['.parentlock', 'lock', 'parent.lock'].forEach((lockFile) => {
        expect(fs.existsSync(path.join(fp.profileDir, lockFile))).toBe(false);
      });
      expect(fs.existsSync(path.join(fp.profileDir, 'empty.file'))).toBe(true);
    });

    it('should return an error if no profileDirectory is provided', async function () {
      await expect(copy({ noProfileDirectory: true })).rejects.toBeInstanceOf(Error);
    });

    it('should copy the profile into destinationDirectory if specified', async function () {
      const fp = await copy({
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

  describe('#Firefox.copyFromUserProfile', function () {
    it('lock files should not be copied over', async function () {
      const fp = await copyFromUserProfile({
        userProfilePath: __dirname,
        name: 'default',
      });
      expect(fs.statSync(fp.profileDir).isDirectory()).toBe(true);
      ['.parentlock', 'lock', 'parent.lock'].forEach((lockFile) => {
        expect(fs.existsSync(path.join(fp.profileDir, lockFile))).toBe(false);
      });
      expect(fs.existsSync(path.join(fp.profileDir, 'empty.file'))).toBe(true);
    });

    it('should return an error if no name is provided', async function () {
      await expect(copyFromUserProfile({ noName: true })).rejects.toBeInstanceOf(Error);
    });

    it('should copy the profile into destinationDirectory if specified', async function () {
      const fp = await copyFromUserProfile({
        userProfilePath: __dirname,
        name: 'default',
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

  describe('#setPreference', function () {
    describe('should correctly store string values', function () {
      it('without newline characters', function () {
        fp.setPreference('test.string.value', 'test string value');
        expect(fp.defaultPreferences).toHaveProperty(
          'test.string.value',
          '"test string value"'
        );
      });

      it('with newline characters', function () {
        fp.setPreference('test.string.value', 'test string\n value');
        expect(fp.defaultPreferences).toHaveProperty(
          'test.string.value',
          '"test string\\n value"'
        );
      });
    });

    it('should correctly store boolean values', function () {
      fp.setPreference('test.true.boolean', true);
      fp.setPreference('test.false.boolean', false);
      expect(fp.defaultPreferences).toHaveProperty(
        'test.true.boolean',
        'true'
      );
      expect(fp.defaultPreferences).toHaveProperty(
        'test.false.boolean',
        'false'
      );
    });
  });

  describe('#setProxy', function () {
    it('should throw an exception if no proxyType is specified', function () {
      expect(() => {
        fp.setProxy({ httpProxy: 'http-proxy-server:8080' });
      }).toThrow(Error);
    });

    it('should allow to set manual proxy', function () {
      fp.setProxy({
        proxyType: 'manual',
        noProxy: 'http://google.com, http://mail.google.com',
        httpProxy: 'http-proxy-server:8080',
        ftpProxy: 'ftp-proxy-server:2121',
        sslProxy: 'ssl-proxy-server:4443',
        socksProxy: 'socks-proxy-server:9999',
      });
      expect(fp.defaultPreferences).toHaveProperty('network.proxy.type', '1');
      expect(fp.defaultPreferences).toHaveProperty(
        'network.proxy.no_proxies_on',
        '"http://google.com, http://mail.google.com"'
      );
      expect(fp.defaultPreferences).toHaveProperty(
        'network.proxy.http',
        '"http-proxy-server"'
      );
      expect(fp.defaultPreferences).toHaveProperty(
        'network.proxy.http_port',
        '8080'
      );
      expect(fp.defaultPreferences).toHaveProperty(
        'network.proxy.ftp',
        '"ftp-proxy-server"'
      );
      expect(fp.defaultPreferences).toHaveProperty(
        'network.proxy.ftp_port',
        '2121'
      );
      expect(fp.defaultPreferences).toHaveProperty(
        'network.proxy.ssl',
        '"ssl-proxy-server"'
      );
      expect(fp.defaultPreferences).toHaveProperty(
        'network.proxy.ssl_port',
        '4443'
      );
      expect(fp.defaultPreferences).toHaveProperty(
        'network.proxy.socks',
        '"socks-proxy-server"'
      );
      expect(fp.defaultPreferences).toHaveProperty(
        'network.proxy.socks_port',
        '9999'
      );
    });

    it('should allow to set auto-config proxy', function () {
      fp.setProxy({
        proxyType: 'pac',
        autoconfigUrl: 'http://url-to-proxy-auto-config',
      });
      expect(fp.defaultPreferences).toHaveProperty('network.proxy.type', '2');
      expect(fp.defaultPreferences).toHaveProperty(
        'network.proxy.autoconfig_url',
        '"http://url-to-proxy-auto-config"'
      );
    });
  });

  describe('#updatePreferences', function () {
    // compat node 0.8 & 0.10
    const encoding: any =
      process.version.indexOf('v0.8.') === 0 ? 'utf8' : { encoding: 'utf8' };

    describe('should correctly output a string value in user.js', function () {
      it('without new line characters', function () {
        fp.setPreference('test.string.value', 'test string value');
        fp.updatePreferences();
        const userPrefsContent = fs.readFileSync(fp.userPrefs, encoding);
        expect(userPrefsContent).toContain(
          'user_pref("test.string.value", "test string value");\n'
        );
      });

      it('with new line characters', function () {
        fp.setPreference('test.string.value', 'test string\nvalue');
        fp.updatePreferences();
        const userPrefsContent = fs.readFileSync(fp.userPrefs, encoding);
        expect(userPrefsContent).toContain(
          'user_pref("test.string.value", "test string\\nvalue");\n'
        );
      });
    });

    it('should correctly output a boolean value in user.js', function () {
      fp.setPreference('test.true.boolean', true);
      fp.setPreference('test.false.boolean', false);
      fp.updatePreferences();
      const userPrefsContent = fs.readFileSync(fp.userPrefs, encoding);
      expect(userPrefsContent).toContain(
        'user_pref("test.true.boolean", true);\n'
      );
      expect(userPrefsContent).toContain(
        'user_pref("test.false.boolean", false);\n'
      );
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

    it('should work with a brand new profile', async function () {
      const zippedProfileString = await promisify(fp.encoded.bind(fp))();
      expect(zippedProfileString).toEqual(brandNewProfileExpectedZip);
    });

    it('should call updatePreferences if preferences were modified', async function () {
      await promisify(fp.encoded.bind(fp))();
      expect(spy).not.toHaveBeenCalled();

      fp.setPreference('test.string.value', 'test string\nvalue');
      await promisify(fp.encoded.bind(fp))();
      expect(spy).toHaveBeenCalled();
    });
  });

  describe('#_addonDetails', function () {
    const getAddonDetails = (p: string) => promisify(fp._addonDetails.bind(fp))(p);

    it('should correctly retrieve addon details from rdf that does not use namespace', async function () {
      const extDetails: any = await getAddonDetails(
        path.join(__dirname, 'extensions/test.no-namespace-template.xpi')
      );
      expect(extDetails.id).toBe('no-namespace@test.test');
      expect(extDetails.name).toBe('test-extension without namespace');
      expect(extDetails.unpack).toBe(true);
      expect(extDetails.version).toBe('2.1.0');
      expect(extDetails.isNative).toBe(false);
    });

    it('should correctly retrieve addon details from rdf that uses namespace', async function () {
      const extDetails: any = await getAddonDetails(
        path.join(__dirname, 'extensions/test.template.xpi')
      );
      expect(extDetails.id).toBe('with-namespace@test.test');
      expect(extDetails.name).toBe('test-extension with namespace');
      expect(extDetails.unpack).toBe(false);
      expect(extDetails.version).toBe('2.2.99');
      expect(extDetails.isNative).toBe(false);
    });

    it('should correctly retrieve addon details from addon that does not use install.rdf', async function () {
      const extDetails: any = await getAddonDetails(
        path.join(__dirname, 'extensions/test.jetpack-template.xpi')
      );
      expect(extDetails.id).toBe('jetpack-addon@test.test');
      expect(extDetails.name).toBe('Jetpack-addon-test');
      expect(extDetails.unpack).toBe(false);
      expect(extDetails.version).toBe('0.0.1');
      expect(extDetails.isNative).toBe(true);
    });
  });

  describe('#_sanitizePref()', function () {
    it('you correctly deal you boolean values', function () {
      expect(fp._sanitizePref('true')).toBe(true);
      expect(fp._sanitizePref('false')).toBe(false);
    });
  });

  describe('#addExtension', function () {
    it('should unzip extensions in profile folder', async function () {
      await promisify(fp.addExtension.bind(fp))(
        path.join(__dirname, 'extensions/png-extension.xpi')
      );
      const extensionDir = path.join(
        fp.profileDir,
        'extensions',
        'id@test.test'
      );
      expect(fs.statSync(extensionDir).isDirectory()).toBe(true);
      expect(fs.statSync(path.join(extensionDir, 'install.rdf')).isFile()).toBe(
        true
      );
      expect(
        fs
          .statSync(path.join(extensionDir, 'breakpointConditionEditor.png'))
          .isFile()
      ).toBe(true);
    });

    it('should unzip extensions in profile folder for jetpack addons', async function () {
      await promisify(fp.addExtension.bind(fp))(
        path.join(__dirname, 'extensions/jetpack-extension.xpi')
      );
      const extensionDir = path.join(
        fp.profileDir,
        'extensions',
        'jetpack-addon@test.test.xpi'
      );
      expect(fs.statSync(extensionDir).isDirectory()).toBe(false);
    });

    it('should not unzip extensions in profile folder when unpack is false', async function () {
      await promisify(fp.addExtension.bind(fp))(
        path.join(__dirname, 'extensions/packed-extension.xpi')
      );
      const extensionDir = path.join(
        fp.profileDir,
        'extensions',
        'packed-extension@test.test.xpi'
      );
      expect(fs.statSync(extensionDir).isFile()).toBe(true);
    });

    it('should not unzip webextensions in profile folder', async function () {
      await promisify(fp.addExtension.bind(fp))(
        path.join(__dirname, 'extensions/webextension.xpi')
      );
      const extensionDir = path.join(
        fp.profileDir,
        'extensions',
        'webextension@test.test.xpi'
      );
      expect(fs.statSync(extensionDir).isFile()).toBe(true);
    });

    it('should return the addon details gathered from install.rdf', async function () {
      const addonDetails: any = await promisify(fp.addExtension.bind(fp))(
        path.join(__dirname, 'extensions/png-extension.xpi')
      );
      expect(addonDetails.id).toBe('id@test.test');
      expect(addonDetails.name).toBe('test-extension');
      expect(addonDetails.version).toBe('2.1.0');
    });

    it('should return the addon details gathered from package.json', async function () {
      const addonDetails: any = await promisify(fp.addExtension.bind(fp))(
        path.join(__dirname, 'extensions/jetpack-extension.xpi')
      );
      expect(addonDetails.id).toBe('jetpack-addon@test.test');
      expect(addonDetails.name).toBe('Jetpack-addon-test');
      expect(addonDetails.version).toBe('0.0.1');
    });

    it('should return the addon details gathered from manifest.json', async function () {
      const addonDetails: any = await promisify(fp.addExtension.bind(fp))(
        path.join(__dirname, 'extensions/webextension.xpi')
      );
      expect(addonDetails.id).toBe('webextension@test.test');
      expect(addonDetails.name).toBe('Test');
      expect(addonDetails.version).toBe('1.0');
    });

    it("should read id from manifest.json's browser_specific_settings", async function () {
      const addonDetails: any = await promisify(fp.addExtension.bind(fp))(
        path.join(
          __dirname,
          'extensions/webextension.browser_specific_settings.xpi'
        )
      );
      expect(addonDetails.id).toBe(
        '{4437251b-dbdb-4815-bd00-bd266af3f2b4}'
      );
      expect(addonDetails.name).toBe('Test');
      expect(addonDetails.version).toBe('1.0');
    });
  });

  describe('#path', function () {
    it('should return the profile directory', function () {
      expect(fp.path()).toBe(fp.profileDir);
    });
  });

  describe('#canAcceptUntrustedCerts', function () {
    it('should return default value if not set', function () {
      expect(fp.canAcceptUntrustedCerts()).toBe(true);
    });
  });

  describe('#setAcceptUntrustedCerts', function () {
    it('should properly set value', function () {
      fp.setAcceptUntrustedCerts(false);
      expect(fp.canAcceptUntrustedCerts()).toBe(false);
    });
  });

  describe('#canAssumeUntrustedCertIssuer', function () {
    it('should return default value if not set', function () {
      expect(fp.canAssumeUntrustedCertIssuer()).toBe(true);
    });
  });

  describe('#setAssumeUntrustedCertIssuer', function () {
    it('should properly set value', function () {
      fp.setAssumeUntrustedCertIssuer(false);
      expect(fp.canAssumeUntrustedCertIssuer()).toBe(false);
    });
  });

  describe('#nativeEventsEnabled', function () {
    it('should return default value if not set', function () {
      expect(fp.nativeEventsEnabled()).toBe(true);
    });
  });

  describe('#setNativeEventsEnabled', function () {
    it('should properly set value', function () {
      fp.setNativeEventsEnabled(false);
      expect(fp.nativeEventsEnabled()).toBe(false);
    });
  });

  describe('#shouldDeleteOnExit', function () {
    it('should properly set internal property', function () {
      expect(fp.willDeleteOnExit()).toBe(true);
      fp.shouldDeleteOnExit(false);
      expect(fp.willDeleteOnExit()).toBe(false);
    });
  });

  describe('#deleteDir', function () {
    it('should delete profile dir', async function () {
      expect(fs.existsSync(fp.path())).toBe(true);
      expect(fs.statSync(fp.path()).isDirectory()).toBe(true);

      await promisify(fp.deleteDir.bind(fp))();
      expect(fs.existsSync(fp.path())).toBe(false);
    });
  });

  describe('#_cleanOnExit', function () {
    it('should delete profile dir', async function () {
      expect(fs.existsSync(fp.path())).toBe(true);
      expect(fs.statSync(fp.path()).isDirectory()).toBe(true);

      fp._cleanOnExit();
      expect(fs.existsSync(fp.path())).toBe(false);
    });
  });
});
