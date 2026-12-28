'use strict';

var path = require('path'),
  FirefoxProfile = require('../lib/firefox_profile'),
  fs = require('fs');

describe('firefox_profile', function () {
  var fp;
  beforeEach(function () {
    // default basic profile
    fp = new FirefoxProfile({});
  });

  afterEach(async function () {
    // will remove the onexit() calls (that deletes the dir folder)
    // prevents warning:
    //   possible EventEmitter memory leak detected.
    //   X listeners added. Use emitter.setMaxListeners() to increase limit.
    if (fp && fp.deleteDir) {
      var done = false;
      fp.deleteDir(function () {
        done = true;
      });
      await vi.waitFor(function () {
        expect(done).toBe(true);
      });
    }
  });

  describe('#constructor', function () {
    it('without parameter, a temp folder will be created', function () {
      expect(fs.statSync(fp.profileDir).isDirectory()).toBe(true);
    });

    it('with string parameter, lock files should not be copied over', async function () {
      var fp = new FirefoxProfile(testProfiles.emptyProfile.path);
      expect(path.basename(fp.profileDir).slice(0, 5)).toBe('copy-');
      expect(fs.statSync(fp.profileDir).isDirectory()).toBe(true);
      ['.parentlock', 'lock', 'parent.lock'].forEach(function (lockFile) {
        expect(fs.existsSync(path.join(fp.profileDir, lockFile))).toBe(false);
      });
      expect(fs.existsSync(path.join(fp.profileDir, 'empty.file'))).toBe(true);
    });

    it('should copy the profile into destinationDirectory if specified', async function () {
      var fp = new FirefoxProfile({
        profileDirectory: testProfiles.emptyProfile.path,
        destinationDirectory: testProfiles.dest,
      });
      expect(fp.profileDir).toBe(testProfiles.dest);
      expect(fs.statSync(fp.profileDir).isDirectory()).toBe(true);
      ['.parentlock', 'lock', 'parent.lock'].forEach(function (lockFile) {
        expect(fs.existsSync(path.join(fp.profileDir, lockFile))).toBe(false);
      });
      expect(fs.existsSync(path.join(fp.profileDir, 'empty.file'))).toBe(true);
    });
  });

  describe('#Firefox.copy', function () {
    it('lock files should not be copied over', async function () {
      var fp;
      FirefoxProfile.copy(testProfiles.emptyProfile.path, function (err, res) {
        expect(err).toBeFalsy();
        fp = res;
      });
      await vi.waitFor(function () {
        expect(fp).toBeDefined();
      });
      expect(fs.statSync(fp.profileDir).isDirectory()).toBe(true);
      ['.parentlock', 'lock', 'parent.lock'].forEach(function (lockFile) {
        expect(fs.existsSync(path.join(fp.profileDir, lockFile))).toBe(false);
      });
      expect(
        fs.existsSync(path.join(fp.profileDir, 'empty.file'))
      ).toBe(true);
    });

    it('should return an error if no profileDirectory is provided', async function () {
      var err;
      FirefoxProfile.copy({ noProfileDirectory: true }, function (e) {
        err = e;
      });
      await vi.waitFor(function () {
        expect(err).toBeInstanceOf(Error);
      });
    });

    it('should copy the profile into destinationDirectory if specified', async function () {
      var fp;
      FirefoxProfile.copy(
        {
          profileDirectory: testProfiles.emptyProfile.path,
          destinationDirectory: testProfiles.dest,
        },
        function (err, res) {
          expect(err).toBeFalsy();
          fp = res;
        }
      );
      await vi.waitFor(function () {
        expect(fp).toBeDefined();
      });
      expect(fp.profileDir).toBe(testProfiles.dest);
      expect(fs.statSync(fp.profileDir).isDirectory()).toBe(true);
      ['.parentlock', 'lock', 'parent.lock'].forEach(function (lockFile) {
        expect(
          fs.existsSync(path.join(fp.profileDir, lockFile))
        ).toBe(false);
      });
      expect(fs.existsSync(path.join(fp.profileDir, 'empty.file'))).toBe(
        true
      );
    });
  });

  describe('#Firefox.copyFromUserProfile', function () {
    it('lock files should not be copied over', async function () {
      var fp;
      FirefoxProfile.copyFromUserProfile(
        {
          userProfilePath: __dirname,
          name: 'default',
        },
        function (err, res) {
          expect(err).toBeFalsy();
          fp = res;
        }
      );
      await vi.waitFor(function () {
        expect(fp).toBeDefined();
      });
      expect(fs.statSync(fp.profileDir).isDirectory()).toBe(true);
      ['.parentlock', 'lock', 'parent.lock'].forEach(function (lockFile) {
        expect(
          fs.existsSync(path.join(fp.profileDir, lockFile))
        ).toBe(false);
      });
      expect(fs.existsSync(path.join(fp.profileDir, 'empty.file'))).toBe(
        true
      );
    });

    it('should return an error if no name is provided', async function () {
      var err;
      FirefoxProfile.copyFromUserProfile({ noName: true }, function (e) {
        err = e;
      });
      await vi.waitFor(function () {
        expect(err).toBeInstanceOf(Error);
      });
    });

    it('should copy the profile into destinationDirectory if specified', async function () {
      var fp;
      FirefoxProfile.copyFromUserProfile(
        {
          userProfilePath: __dirname,
          name: 'default',
          destinationDirectory: testProfiles.dest,
        },
        function (err, res) {
          expect(err).toBeFalsy();
          fp = res;
        }
      );
      await vi.waitFor(function () {
        expect(fp).toBeDefined();
      });
      expect(fp.profileDir).toBe(testProfiles.dest);
      expect(fs.statSync(fp.profileDir).isDirectory()).toBe(true);
      ['.parentlock', 'lock', 'parent.lock'].forEach(function (lockFile) {
        expect(
          fs.existsSync(path.join(fp.profileDir, lockFile))
        ).toBe(false);
      });
      expect(fs.existsSync(path.join(fp.profileDir, 'empty.file'))).toBe(
        true
      );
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
    it('should throw an expection if no proxyType is specified', function () {
      expect(function () {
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
    var encoding =
      process.version.indexOf('v0.8.') === 0 ? 'utf8' : { encoding: 'utf8' };
    describe('should correctly output a string value in user.js', function () {
      it('without new line characters', function () {
        fp.setPreference('test.string.value', 'test string value');
        fp.updatePreferences();
        var userPrefsContent = fs.readFileSync(fp.userPrefs, encoding);
        expect(userPrefsContent).toContain(
          'user_pref("test.string.value", "test string value");\n'
        );
      });

      it('with new line characters', function () {
        fp.setPreference('test.string.value', 'test string\nvalue');
        fp.updatePreferences();
        var userPrefsContent = fs.readFileSync(fp.userPrefs, encoding);
        expect(userPrefsContent).toContain(
          'user_pref("test.string.value", "test string\\nvalue");\n'
        );
      });
    });
    it('should correctly output a boolean value in user.js', function () {
      fp.setPreference('test.true.boolean', true);
      fp.setPreference('test.false.boolean', false);
      fp.updatePreferences();
      var userPrefsContent = fs.readFileSync(fp.userPrefs, encoding);
      expect(userPrefsContent).toContain(
        'user_pref("test.true.boolean", true);\n'
      );
      expect(userPrefsContent).toContain(
        'user_pref("test.false.boolean", false);\n'
      );
    });
  });

  describe('#encoded', function () {
    var spy;
    beforeEach(function () {
      spy = vi.spyOn(fp, 'updatePreferences');
    });
    afterEach(function () {
      spy.mockRestore();
    });
    it('should work with a brand new profile', async function () {
      var zippedProfileString;
      fp.encoded(function (err, res) {
        expect(err).toBeFalsy();
        zippedProfileString = res;
      });
      await vi.waitFor(function () {
        expect(zippedProfileString).toBeDefined();
      });
      expect(zippedProfileString).toEqual(
        testProfiles.brandNewProfile.expectedZip
      );
    });

    it('should call updatePreferences if preferences were modified', async function () {
      var done = false;
      fp.encoded(function (err) {
        expect(err).toBeFalsy();
        done = true;
      });
      await vi.waitFor(function () {
        expect(done).toBe(true);
      });
      expect(spy).not.toHaveBeenCalled();
      fp.setPreference('test.string.value', 'test string\nvalue');
      done = false;
      fp.encoded(function (err) {
        expect(err).toBeFalsy();
        done = true;
      });
      await vi.waitFor(function () {
        expect(done).toBe(true);
      });
      expect(spy).toHaveBeenCalled();
    });
  });

  describe('#__addonDetails', function () {
    it('should correctly retrieve addon details from rdf that does not use namespace', async function () {
      var extDetails;
      fp._addonDetails(
        path.join(__dirname, 'extensions/test.no-namespace-template.xpi'),
        function (details) {
          extDetails = details;
        }
      );
      await vi.waitFor(function () {
        expect(extDetails).toBeDefined();
      });
      expect(extDetails.id).toBe('no-namespace@test.test');
      expect(extDetails.name).toBe('test-extension without namespace');
      expect(extDetails.unpack).toBe(true);
      expect(extDetails.version).toBe('2.1.0');
      expect(extDetails.isNative).toBe(false);
    });

    it('should correctly retrieve addon details from rdf that uses namespace', async function () {
      var extDetails;
      fp._addonDetails(
        path.join(__dirname, 'extensions/test.template.xpi'),
        function (details) {
          extDetails = details;
        }
      );
      await vi.waitFor(function () {
        expect(extDetails).toBeDefined();
      });
      expect(extDetails.id).toBe('with-namespace@test.test');
      expect(extDetails.name).toBe('test-extension with namespace');
      expect(extDetails.unpack).toBe(false);
      expect(extDetails.version).toBe('2.2.99');
      expect(extDetails.isNative).toBe(false);
    });

    it('should correctly retrieve addon details from addon that does not use install.rdf', async function () {
      var extDetails;
      fp._addonDetails(
        path.join(__dirname, 'extensions/test.jetpack-template.xpi'),
        function (details) {
          extDetails = details;
        }
      );
      await vi.waitFor(function () {
        expect(extDetails).toBeDefined();
      });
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
      var done = false;
      fp.addExtension(
        path.join(__dirname, 'extensions/png-extension.xpi'),
        function (err) {
          expect(err).toBeFalsy();
          done = true;
        }
      );
      await vi.waitFor(function () {
        expect(done).toBe(true);
      });
      var exensionDir = path.join(
        fp.profileDir,
        'extensions',
        'id@test.test'
      );
      expect(fs.statSync(exensionDir).isDirectory()).toBe(true);
      expect(fs.statSync(path.join(exensionDir, 'install.rdf')).isFile()).toBe(
        true
      );
      expect(
        fs
          .statSync(path.join(exensionDir, 'breakpointConditionEditor.png'))
          .isFile()
      ).toBe(true);
    });

    it('should unzip extensions in profile folder for jetpack addons', async function () {
      var done = false;
      fp.addExtension(
        path.join(__dirname, 'extensions/jetpack-extension.xpi'),
        function (err) {
          expect(err).toBeFalsy();
          done = true;
        }
      );
      await vi.waitFor(function () {
        expect(done).toBe(true);
      });
      var exensionDir = path.join(
        fp.profileDir,
        'extensions',
        'jetpack-addon@test.test.xpi'
      );
      expect(fs.statSync(exensionDir).isDirectory()).toBe(false);
    });

    it('should not unzip extensions in profile folder when unpack is false', async function () {
      var done = false;
      fp.addExtension(
        path.join(__dirname, 'extensions/packed-extension.xpi'),
        function (err) {
          expect(err).toBeFalsy();
          done = true;
        }
      );
      await vi.waitFor(function () {
        expect(done).toBe(true);
      });
      var exensionDir = path.join(
        fp.profileDir,
        'extensions',
        'packed-extension@test.test.xpi'
      );
      expect(fs.statSync(exensionDir).isFile()).toBe(true);
    });

    it('should not unzip webextensions in profile folder', async function () {
      var done = false;
      fp.addExtension(
        path.join(__dirname, 'extensions/webextension.xpi'),
        function (err) {
          expect(err).toBeFalsy();
          done = true;
        }
      );
      await vi.waitFor(function () {
        expect(done).toBe(true);
      });
      var exensionDir = path.join(
        fp.profileDir,
        'extensions',
        'webextension@test.test.xpi'
      );
      expect(fs.statSync(exensionDir).isFile()).toBe(true);
    });

    it('should return the addon details gathered from install.rdf', async function () {
      var addonDetails;
      fp.addExtension(
        path.join(__dirname, 'extensions/png-extension.xpi'),
        function (err, res) {
          expect(err).toBeFalsy();
          addonDetails = res;
        }
      );
      await vi.waitFor(function () {
        expect(addonDetails).toBeDefined();
      });
      expect(addonDetails.id).toBe('id@test.test');
      expect(addonDetails.name).toBe('test-extension');
      expect(addonDetails.version).toBe('2.1.0');
    });

    it('should return the addon details gathered from package.json', async function () {
      var addonDetails;
      fp.addExtension(
        path.join(__dirname, 'extensions/jetpack-extension.xpi'),
        function (err, res) {
          expect(err).toBeFalsy();
          addonDetails = res;
        }
      );
      await vi.waitFor(function () {
        expect(addonDetails).toBeDefined();
      });
      expect(addonDetails.id).toBe('jetpack-addon@test.test');
      expect(addonDetails.name).toBe('Jetpack-addon-test');
      expect(addonDetails.version).toBe('0.0.1');
    });

    it('should return the addon details gathered from manifest.json', async function () {
      var addonDetails;
      fp.addExtension(
        path.join(__dirname, 'extensions/webextension.xpi'),
        function (err, res) {
          expect(err).toBeFalsy();
          addonDetails = res;
        }
      );
      await vi.waitFor(function () {
        expect(addonDetails).toBeDefined();
      });
      expect(addonDetails.id).toBe('webextension@test.test');
      expect(addonDetails.name).toBe('Test');
      expect(addonDetails.version).toBe('1.0');
    });

    it("should read id from manifest.json's browser_specific_settings", async function () {
      var addonDetails;
      fp.addExtension(
        path.join(
          __dirname,
          'extensions/webextension.browser_specific_settings.xpi'
        ),
        function (err, res) {
          expect(err).toBeFalsy();
          addonDetails = res;
        }
      );
      await vi.waitFor(function () {
        expect(addonDetails).toBeDefined();
      });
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

      var done = false;
      fp.deleteDir(function (err) {
        expect(err).toBeFalsy();
        done = true;
      });
      await vi.waitFor(function () {
        expect(done).toBe(true);
      });
      expect(fs.existsSync(fp.path())).toBe(false);
    });
  });

  describe('#_cleanOnExit', function () {
    it('should delete profile dir', function () {
      expect(fs.existsSync(fp.path())).toBe(true);
      expect(fs.statSync(fp.path()).isDirectory()).toBe(true);

      // simulating a process exit...
      var res = fp._cleanOnExit();
      expect(fs.existsSync(fp.path())).toBe(false);
    });
  });
});
