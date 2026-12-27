/*global describe:false, it:false, before, beforeEach:false, afterEach:false*/

'use strict';

var chai = require('chai');

global.expect = chai.expect;
global.testProfiles = require('./test_profiles');
global.sinon = require('sinon');

chai.use(require('sinon-chai'));
// chai-fs and chai-as-promised: loaded but unused; skip during dev deps upgrade
// Will be removed when migrating to vitest.
