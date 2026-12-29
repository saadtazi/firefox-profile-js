import os from 'os';
import path from 'path';
import util from 'util';
import fs from 'fs-extra';
import { parseString } from 'xml2js';
import AdmZip from 'adm-zip';
import ProfileFinder from './profile_finder.js';
const config = {
    ANONYMOUS_PROFILE_NAME: 'WEBDRIVER_ANONYMOUS_PROFILE',
    DEFAULT_PREFERENCES: {
        'app.update.auto': 'false',
        'app.update.enabled': 'false',
        'browser.download.manager.showWhenStarting': 'false',
        'browser.EULA.override': 'true',
        'browser.EULA.3.accepted': 'true',
        'browser.link.open_external': '2',
        'browser.link.open_newwindow': '2',
        'browser.offline': 'false',
        'browser.safebrowsing.enabled': 'false',
        'browser.search.update': 'false',
        'extensions.blocklist.enabled': 'false',
        'browser.sessionstore.resume_from_crash': 'false',
        'browser.shell.checkDefaultBrowser': 'false',
        'browser.tabs.warnOnClose': 'false',
        'browser.tabs.warnOnOpen': 'false',
        'browser.startup.page': '0',
        'browser.safebrowsing.malware.enabled': 'false',
        'startup.homepage_welcome_url': '"about:blank"',
        'devtools.errorconsole.enabled': 'true',
        'dom.disable_open_during_load': 'false',
        'extensions.autoDisableScopes': 10,
        'extensions.logging.enabled': 'true',
        'extensions.update.enabled': 'false',
        'extensions.update.notifyUser': 'false',
        'network.manage-offline-status': 'false',
        'network.http.max-connections-per-server': '10',
        'network.http.phishy-userpass-length': '255',
        'offline-apps.allow_by_default': 'true',
        'prompts.tab_modal.enabled': 'false',
        'security.fileuri.origin_policy': '3',
        'security.fileuri.strict_origin_policy': 'false',
        'security.warn_entering_secure': 'false',
        'security.warn_entering_secure.show_once': 'false',
        'security.warn_entering_weak': 'false',
        'security.warn_entering_weak.show_once': 'false',
        'security.warn_leaving_secure': 'false',
        'security.warn_leaving_secure.show_once': 'false',
        'security.warn_submit_insecure': 'false',
        'security.warn_viewing_mixed': 'false',
        'security.warn_viewing_mixed.show_once': 'false',
        'signon.rememberSignons': 'false',
        'toolkit.networkmanager.disable': 'true',
        'toolkit.telemetry.enabled': 'false',
        'toolkit.telemetry.prompted': '2',
        'toolkit.telemetry.rejected': 'true',
        'javascript.options.showInConsole': 'true',
        'browser.dom.window.dump.enabled': 'true',
        webdriver_accept_untrusted_certs: 'true',
        webdriver_enable_native_events: 'true',
        webdriver_assume_untrusted_issuer: 'true',
        'dom.max_script_run_time': '30',
    },
};
function isValidAOMAddonId(s) {
    return /^(\{[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\}|[a-z0-9-\._]*\@[a-z0-9-\._]+)$/i.test(s || '');
}
function getID(manifest) {
    if (manifest.id) {
        return isValidAOMAddonId(manifest.id) ? manifest.id : null;
    }
    if (manifest.name && typeof manifest.name === 'string') {
        const id = `@${manifest.name}`;
        return isValidAOMAddonId(id) ? id : null;
    }
    return null;
}
function unprefix(root, node, prefix) {
    return root[prefix + ':' + node] || root[node];
}
function parseOptions(opts) {
    if (typeof opts === 'string') {
        return { profileDirectory: opts };
    }
    return opts || {};
}
function isNotLockFile(filePath) {
    const file = path.basename(filePath);
    return !/^(parent\.lock|lock|\.parentlock)$/.test(file);
}
const ffValues = {
    direct: 0,
    manual: 1,
    pac: 2,
    system: 3,
};
export class FirefoxProfile {
    profileDir;
    defaultPreferences;
    _deleteOnExit;
    _deleteZippedProfile;
    _preferencesModified;
    extensionsDir;
    userPrefs;
    onExit;
    onSigInt;
    static Finder = ProfileFinder;
    constructor(options) {
        const opts = parseOptions(options);
        const hasDestDir = !!opts.destinationDirectory;
        this.profileDir = opts.profileDirectory || '';
        this.defaultPreferences = { ...config.DEFAULT_PREFERENCES };
        this._deleteOnExit = !hasDestDir;
        this._deleteZippedProfile = true;
        this._preferencesModified = false;
        if (!this.profileDir) {
            this.profileDir = opts.destinationDirectory || this._createTempFolder();
        }
        else {
            const tmpDir = opts.destinationDirectory || this._createTempFolder('copy-');
            fs.copySync(opts.profileDirectory, tmpDir, {
                clobber: true,
                filter: isNotLockFile,
            });
            this.profileDir = tmpDir;
        }
        this.extensionsDir = path.join(this.profileDir, 'extensions');
        this.userPrefs = path.join(this.profileDir, 'user.js');
        if (fs.pathExistsSync(this.userPrefs)) {
            this._readExistingUserjs();
        }
        const self = this;
        this.onExit = function () {
            if (self._deleteOnExit) {
                self._cleanOnExit();
            }
        };
        this.onSigInt = function () {
            process.exit(130);
        };
        process.addListener('exit', self.onExit);
        process.addListener('SIGINT', self.onSigInt);
    }
    _copy(profileDirectory, cb) {
        fs.copy(profileDirectory, this.profileDir, {
            clobber: true,
            filter: isNotLockFile,
        }, cb);
    }
    static copy(options, cb) {
        const opts = parseOptions(options);
        if (!opts.profileDirectory) {
            cb &&
                cb(new Error('firefoxProfile: .copy() requires profileDirectory option'));
            return;
        }
        const profile = new FirefoxProfile({
            profileDirectory: opts.profileDirectory,
            destinationDirectory: opts.destinationDirectory,
        });
        profile._copy(opts.profileDirectory, function (err) {
            cb && cb(err || null, profile);
        });
    }
    static copyFromUserProfile(opts, cb) {
        if (!opts || !opts.name) {
            cb &&
                cb(new Error('firefoxProfile: .copyFromUserProfile() requires a name options'));
            return;
        }
        const finder = new ProfileFinder(opts.userProfilePath);
        finder.getPath(opts.name, function (err, profilePath) {
            if (err || !profilePath) {
                cb(err || new Error('cannot find profile ' + opts.name));
                return;
            }
            FirefoxProfile.copy({
                destinationDirectory: opts.destinationDirectory,
                profileDirectory: profilePath,
            }, cb);
        });
    }
    deleteDir(cb) {
        const self = this;
        process.removeListener('exit', self.onExit);
        process.removeListener('SIGINT', self.onSigInt);
        this.shouldDeleteOnExit(false);
        if (fs.existsSync(this.profileDir)) {
            fs.removeSync(this.profileDir);
        }
        cb && cb();
    }
    _cleanOnExit() {
        if (fs.existsSync(this.profileDir)) {
            try {
                if (fs.rmSync) {
                    fs.rmSync(this.profileDir, { recursive: true, force: true });
                }
                else {
                    fs.removeSync(this.profileDir);
                }
            }
            catch (e) {
                console.warn('[firefox-profile] cannot delete profileDir on exit', this.profileDir, e);
            }
        }
    }
    shouldDeleteOnExit(bool) {
        this._deleteOnExit = bool;
    }
    willDeleteOnExit() {
        return this._deleteOnExit;
    }
    setPreference(key, value) {
        let cleanValue = '';
        if (value === true) {
            cleanValue = 'true';
        }
        else if (value === false) {
            cleanValue = 'false';
        }
        else if (typeof value === 'string') {
            cleanValue = '"' + value.replace('\n', '\\n') + '"';
        }
        else {
            cleanValue = parseInt(String(value), 10).toString();
        }
        this.defaultPreferences[key] = cleanValue;
        this._preferencesModified = true;
    }
    addExtension(extension, cb) {
        this._installExtension(extension, cb);
    }
    addExtensions(extensions, cb) {
        const addExtension = util.promisify(this.addExtension.bind(this));
        const promises = extensions.map((extension) => addExtension(path.normalize(extension)));
        util.callbackify(() => Promise.all(promises))(cb);
    }
    updatePreferences() {
        this._writeUserPrefs(this.defaultPreferences);
    }
    path() {
        return this.profileDir;
    }
    canAcceptUntrustedCerts() {
        return this._sanitizePref(this.defaultPreferences['webdriver_accept_untrusted_certs']);
    }
    setAcceptUntrustedCerts(val) {
        this.defaultPreferences['webdriver_accept_untrusted_certs'] = val;
    }
    canAssumeUntrustedCertIssuer() {
        return this._sanitizePref(this.defaultPreferences['webdriver_assume_untrusted_issuer']);
    }
    setAssumeUntrustedCertIssuer(val) {
        this.defaultPreferences['webdriver_assume_untrusted_issuer'] = val;
    }
    nativeEventsEnabled() {
        return this._sanitizePref(this.defaultPreferences['webdriver_enable_native_events']);
    }
    setNativeEventsEnabled(val) {
        this.defaultPreferences['webdriver_enable_native_events'] = val;
    }
    encoded(cb) {
        try {
            const self = this;
            if (this._preferencesModified) {
                this.updatePreferences();
            }
            const zip = new AdmZip();
            zip.addLocalFolder(path.resolve(self.profileDir));
            const base64 = zip.toBuffer().toString('base64');
            cb(null, base64);
        }
        catch (e) {
            cb(e);
        }
    }
    encode = this.encoded;
    setProxy(proxy) {
        if (!proxy || !proxy.proxyType) {
            throw new Error('firefoxProfile: not a valid proxy type');
        }
        this.setPreference('network.proxy.type', ffValues[proxy.proxyType]);
        switch (proxy.proxyType) {
            case 'manual':
                if (proxy.noProxy) {
                    this.setPreference('network.proxy.no_proxies_on', proxy.noProxy);
                }
                this._setManualProxyPreference('ftp', proxy.ftpProxy);
                this._setManualProxyPreference('http', proxy.httpProxy);
                this._setManualProxyPreference('ssl', proxy.sslProxy);
                this._setManualProxyPreference('socks', proxy.socksProxy);
                break;
            case 'pac':
                this.setPreference('network.proxy.autoconfig_url', proxy.autoconfigUrl || proxy.autoConfigUrl);
                break;
        }
    }
    _writeUserPrefs(userPrefs) {
        let content = '';
        Object.keys(userPrefs).forEach(function (val) {
            content = content + 'user_pref("' + val + '", ' + userPrefs[val] + ');\n';
        });
        fs.writeFileSync(this.userPrefs, content);
    }
    _readExistingUserjs() {
        const self = this;
        const regExp = /user_pref\(['"](.*)["'],\s*(.*)\)/;
        const contentLines = fs.readFileSync(this.userPrefs, 'utf8').split('\n');
        contentLines.forEach(function (line) {
            const found = line.match(regExp);
            if (found) {
                self.defaultPreferences[found[1]] = found[2];
            }
        });
    }
    _installExtension(addon, cb) {
        let tmpDir = null;
        let xpiFile = null;
        const self = this;
        if (addon.slice(-4) === '.xpi') {
            tmpDir = this._createTempFolder(addon.split(path.sep).pop());
            const zip = new AdmZip(addon);
            zip.extractAllTo(tmpDir, true);
            xpiFile = addon;
            addon = tmpDir;
        }
        this._addonDetails(addon, function (err, addonDetails) {
            if (err || !addonDetails) {
                cb(err || new Error('FirefoxProfile: the addon details could not be found!'));
                return;
            }
            const addonId = getID(addonDetails);
            const unpack = addonDetails.unpack === undefined ? true : addonDetails.unpack;
            if (!addonId) {
                cb(new Error('FirefoxProfile: the addon id could not be found!'));
                return;
            }
            const addonPath = path.join(self.extensionsDir, path.sep, addonId);
            util.callbackify(async function run() {
                await fs.mkdirp(self.extensionsDir);
                if (!unpack && xpiFile) {
                    await fs.copy(xpiFile, addonPath + '.xpi');
                }
                else {
                    await fs.mkdir(addonPath);
                    await fs.copy(addon, addonPath, {
                        clobber: true,
                    });
                }
                if (tmpDir) {
                    fs.removeSync(tmpDir);
                }
                return addonDetails;
            })(cb);
        });
    }
    _addonDetails(addonPath, cb) {
        const details = {
            id: null,
            name: null,
            unpack: true,
            version: null,
            isNative: false,
        };
        const self = this;
        function getNamespaceId(doc, url) {
            const namespaces = doc[Object.keys(doc)[0]].$;
            let pref = null;
            Object.keys(namespaces).forEach(function (prefix) {
                if (namespaces[prefix] === url) {
                    pref = prefix.replace('xmlns:', '');
                    return false;
                }
            });
            return pref;
        }
        let doc;
        try {
            doc = fs.readFileSync(path.join(addonPath, 'install.rdf'));
        }
        catch (e) {
            try {
                let webExtManifest = JSON.parse(fs.readFileSync(path.join(addonPath, 'manifest.json'), 'utf8'));
                details.unpack = false;
                webExtManifest = webExtManifest || {};
                details.id = ((webExtManifest.browser_specific_settings || {}).gecko || {}).id;
                if (!details.id) {
                    details.id = ((webExtManifest.applications || {}).gecko || {}).id;
                }
                details.name = webExtManifest.name;
                details.version = webExtManifest.version;
                cb && cb(null, details);
                return;
            }
            catch (e2) {
                let manifest;
                try {
                    manifest = JSON.parse(fs.readFileSync(path.join(addonPath, 'package.json'), 'utf8'));
                }
                catch (e3) {
                    manifest = {};
                }
                details.unpack = false;
                details.isNative = true;
                Object.keys(details).forEach(function (prop) {
                    if (manifest[prop] !== undefined) {
                        details[prop] = manifest[prop];
                    }
                });
                cb && cb(null, details);
                return;
            }
        }
        parseString(doc, function (err, parsedDoc) {
            if (err) {
                cb && cb(null, details);
                return;
            }
            const em = getNamespaceId(parsedDoc, 'http://www.mozilla.org/2004/em-rdf#');
            const rdf = getNamespaceId(parsedDoc, 'http://www.w3.org/1999/02/22-rdf-syntax-ns#');
            const rdfNode = unprefix(parsedDoc, 'RDF', rdf);
            let description = unprefix(rdfNode, 'Description', rdf);
            if (description && description[0]) {
                description = description[0];
            }
            if (description && description.$) {
                Object.keys(description.$).forEach(function (attr) {
                    const cleanAttr = attr.replace((em || '') + ':', '');
                    if (details[cleanAttr] !== undefined) {
                        details[cleanAttr] = description.$[attr];
                    }
                });
            }
            if (description) {
                Object.keys(description).forEach(function (attr) {
                    const cleanAttr = attr.replace((em || '') + ':', '');
                    if (details[cleanAttr] !== undefined && attr !== '$') {
                        details[cleanAttr] = self._sanitizePref(description[attr][0]);
                    }
                });
            }
            cb && cb(null, details);
        });
    }
    _createTempFolder(prefix) {
        return (fs.mkdtempSync(path.resolve(os.tmpdir(), prefix || 'firefox-profile')) + '/');
    }
    _sanitizePref(val) {
        if (val === 'true') {
            return true;
        }
        if (val === 'false') {
            return false;
        }
        else {
            return val;
        }
    }
    _setManualProxyPreference(key, setting) {
        if (!setting || setting === '') {
            return;
        }
        const hostDetails = setting.split(':');
        this.setPreference('network.proxy.' + key, hostDetails[0]);
        if (hostDetails[1]) {
            this.setPreference('network.proxy.' + key + '_port', parseInt(hostDetails[1], 10));
        }
    }
}
export default FirefoxProfile;
//# sourceMappingURL=firefox_profile.js.map