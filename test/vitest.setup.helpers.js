/* global beforeEach, global */
'use strict';

var fsa = require('fs-extra');
var testProfiles = require('./test_helpers');

// Make testProfiles available globally (replaces old test/require.js)
global.testProfiles = testProfiles;

// Global beforeEach: clean and recreate the dest directory
// (replaces old test/before.js)
var destExists = false;

function setupDestDir() {
  // remove first to handle race conditions and leftover dirs
  if (fsa.existsSync(testProfiles.dest)) {
    fsa.removeSync(testProfiles.dest);
  }
  fsa.mkdirSync(testProfiles.dest, { recursive: true });
  destExists = true;
}

beforeEach(function () {
  if (!destExists) {
    setupDestDir();
  } else {
    // race condition from parallel tests — handle gracefully
    try {
      fsa.removeSync(testProfiles.dest);
    } catch (e) {
      // ignore
    }
    try {
      fsa.mkdirSync(testProfiles.dest, { recursive: true });
    } catch (e) {
      // ignore
    }
  }
});

afterEach(function () {
  if (destExists && fsa.existsSync(testProfiles.dest)) {
    try {
      fsa.removeSync(testProfiles.dest);
    } catch (e) {
      // ignore cleanup failures
    }
  }
  destExists = false;
});
