import { describe, it, expect, beforeEach, afterEach, beforeAll, vi } from 'vitest';
import path from 'path';
import { fileURLToPath } from 'url';
import { promisify } from 'util';
import Finder from '../lib/profile_finder.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

let finder: any;
let locateDirSpy: any;
let readProfilesSpy: any;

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

    const tests = [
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
      finder = new Finder(__dirname);
      const profiles: any = await promisify(finder.readProfiles.bind(finder))();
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
      await promisify(finder.getPath.bind(finder))('default');
      expect(readProfilesSpy).toHaveBeenCalledTimes(1);
    });

    it('should not call readProfiles if it was not called before', async function () {
      finder = new Finder(__dirname);
      await promisify(finder.readProfiles.bind(finder))();
      const callCountAfterFirstRead = readProfilesSpy.mock.calls.length;
      
      const dftProfile = finder.getPath('default');
      expect(readProfilesSpy.mock.calls.length).toBe(
        callCountAfterFirstRead
      );
      expect(dftProfile).toEqual(path.join(__dirname, 'empty-profile'));

      await promisify(finder.getPath.bind(finder))('default');
      expect(readProfilesSpy.mock.calls.length).toBe(
        callCountAfterFirstRead
      );
    });

    it('should return a profile if it exists', async function () {
      finder = new Finder(__dirname);
      await promisify(finder.getPath.bind(finder))('default');
      expect(readProfilesSpy).toHaveBeenCalledTimes(1);
    });
  });
});
