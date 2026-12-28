'use strict';

var path = require('path'),
  Finder = require('../lib/profile_finder'),
  finder,
  locateDirSpy,
  readProfilesSpy;

describe('profile_finder', function () {
  afterEach(function () {
    vi.resetAllMocks();
  });

  describe('#constructor', function () {
    beforeEach(function () {
      locateDirSpy = vi.spyOn(Finder, 'locateUserDirectory');
    });

    it('should call Finder.locateUserDirectory if no param is provided', function () {
      finder = new Finder();
      expect(locateDirSpy).toHaveBeenCalledTimes(1);
    });

    it('should not call Finder.locateUserDirectory if a param is provided', function () {
      finder = new Finder('path/to/somewhere');
      expect(locateDirSpy).not.toHaveBeenCalled();
    });
  });

  describe('#Finder.locateUserDirectory', function () {
    beforeAll(function () {
      if (!process.env.HOME) {
        process.env.HOME = '/somewhere';
      }
      if (!process.env.APPDATA) {
        process.env.APPDATA = '/somewhere';
      }
    });

    var tests = [
      {
        platform: 'darwin',
        endsWith: /\/Library\/Application Support\/Firefox$/,
      },
      { platform: 'linux', endsWith: /\/.config\/mozilla\/firefox$/ },
      { platform: 'win32', endsWith: /\/Mozilla\/Firefox$/ },
    ];
    tests.forEach(function (test) {
      it('should return path to user profile', function () {
        expect(Finder.locateUserDirectory(test.platform)).toMatch(
          test.endsWith
        );
      });
    });
  });

  describe('#readProfiles', function () {
    it('should return only profiles from profiles.ini', async function () {
      var profiles = await new Promise(function (resolve, reject) {
        finder = new Finder(__dirname);
        finder.readProfiles(function (err, profiles) {
          if (err) reject(err);
          else resolve(profiles);
        });
      });
      expect(profiles).toHaveLength(3);
      expect(profiles[0]).toEqual({
        Name: 'default',
        IsRelative: '1',
        Path: 'empty-profile',
        Default: '1',
      });
    });
  });

  describe('#getPath', function () {
    beforeEach(function () {
      readProfilesSpy = vi.spyOn(Finder.prototype, 'readProfiles');
    });

    it('should call readProfiles if it was not called before', async function () {
      finder = new Finder(__dirname);
      await new Promise(function (resolve) {
        finder.getPath('default', function () { resolve(); });
      });
      expect(readProfilesSpy).toHaveBeenCalledTimes(1);
    });

    it('should not call readProfiles if it was not called before', async function () {
      finder = new Finder(__dirname);
      await new Promise(function (resolve) {
        finder.readProfiles(function () { resolve(); });
      });
      var callCountAfterFirstRead = readProfilesSpy.mock.calls.length;
      // no callback needed
      var dftProfile = finder.getPath('default');
      expect(readProfilesSpy.mock.calls.length).toBe(
        callCountAfterFirstRead
      );
      expect(dftProfile).toEqual(path.join(__dirname, 'empty-profile'));

      // but you can for consistency...
      await new Promise(function (resolve) {
        finder.getPath('default', function () { resolve(); });
      });
      expect(readProfilesSpy.mock.calls.length).toBe(
        callCountAfterFirstRead
      );
    });

    it('should return a profile if it exists', async function () {
      finder = new Finder(__dirname);
      await new Promise(function (resolve) {
        finder.getPath('default', function () { resolve(); });
      });
      expect(readProfilesSpy).toHaveBeenCalledTimes(1);
    });
  });
});
