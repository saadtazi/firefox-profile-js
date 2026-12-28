'use strict';

var fs = require('fs'),
    path = require('path'),
    exec = require('child_process').exec;

describe('firefox profile command line interface (CLI)', function() {

  describe('when called with -h or --help', function () {
    ['-h', '--help'].forEach(function (flag) {
      it('should display the `usage` help message with ' + flag, async function () {
        var stdout = await new Promise(function (resolve, reject) {
          exec('./lib/cli.js ' + flag, function (err, out) {
            if (err) reject(err);
            else resolve(out);
          });
        });
        expect(stdout.substr(0, 6)).toBe('usage:');
      });
    });
  });

  describe('when called with -o or --output flag', function () {
    it('should create an empty profile in the output folder', async function () {
      await new Promise(function (resolve, reject) {
        exec(
          './lib/cli.js -e ./test/extensions/jetpack-extension.xpi -o ' + testProfiles.dest,
          function (err) {
            if (err) reject(err);
            else resolve();
          }
        );
      });
      expect(fs.existsSync(testProfiles.dest)).toBe(true);
      expect(
        fs.statSync(path.join(testProfiles.dest, 'extensions')).isDirectory()
      ).toBe(true);
    });
  });

  // -p/--profile param test removed: requires specific user profile setup,
  // not feasible in CI or cross-platform without a real Firefox installation.

  describe('when called with -c or --copy param', function () {
    it('should copy an existing profile folder', async function () {
      await new Promise(function (resolve, reject) {
        exec('./lib/cli.js -c ./test/empty-profile -o ' + testProfiles.dest, function (err, stdout) {
          if (err) reject(err);
          else resolve(stdout);
        });
      });
      expect(fs.existsSync(path.join(testProfiles.dest, 'empty.file'))).toBe(true);
      expect(fs.existsSync(path.join(testProfiles.dest, '.parentlock'))).toBe(false);
    });
  });

  describe('when called with -b or --base64', function () {

    var outputFilePath = path.join(testProfiles.dest, 'emptyProfile.prof');

    beforeAll(async function () {
      if (fs.existsSync(outputFilePath)) {
        await new Promise(function (resolve, reject) {
          fs.unlink(outputFilePath, function (err) {
            if (err) reject(err);
            else resolve();
          });
        });
      }
    });

    it('should write to stdout the base64 zipped representation of the profile if no value is specified', async function () {
      var stdout = await new Promise(function (resolve, reject) {
        exec('./lib/cli.js -b', function (err, out) {
          if (err) reject(err);
          else resolve(out);
        });
      });
      expect(stdout).toEqual(testProfiles.brandNewProfile.expectedZip);
    });

    it('should write to a file the base64 zipped representation of the profile if a file_path is specified', async function () {
      await new Promise(function (resolve, reject) {
        exec('./lib/cli.js -b ' + outputFilePath, function (err, stdout) {
          if (err) reject(err);
          else resolve(stdout);
        });
      });
      expect(fs.existsSync(outputFilePath)).toBe(true);
      var fileContent = fs.readFileSync(outputFilePath, { encoding: 'utf8' });
      expect(fileContent).toEqual(testProfiles.brandNewProfile.expectedZip);
    });
  });
});
