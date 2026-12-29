import os from "node:os";
import path from "node:path";
import util from "node:util";
import AdmZip from "adm-zip";
import fs from "fs-extra";
import { parseString } from "xml2js";
import ProfileFinder from "./profile_finder.js";

export interface ConstructorOptions {
  profileDirectory?: string;
  destinationDirectory?: string;
}

export interface CopyFromUserProfileOptions {
  name: string;
  userProfilePath?: string;
  destinationDirectory?: string;
}

export interface NoProxySettings {
  proxyType: "direct";
}

export interface SystemProxySettings {
  proxyType: "system";
}

export interface AutomaticProxySettings {
  proxyType: "pac";
  autoconfigUrl: string;
  autoConfigUrl?: string;
}

export interface ManualProxySettings {
  proxyType: "manual";
  ftpProxy?: string;
  httpProxy?: string;
  sslProxy?: string;
  socksProxy?: string;
  noProxy?: string;
}

export type ProxySettings =
  | NoProxySettings
  | SystemProxySettings
  | AutomaticProxySettings
  | ManualProxySettings;

export interface AddonDetails {
  id: string | null;
  name: string | null;
  version: string | null;
  unpack: boolean;
  isNative: boolean;
}

const config = {
  ANONYMOUS_PROFILE_NAME: "WEBDRIVER_ANONYMOUS_PROFILE",
  DEFAULT_PREFERENCES: {
    "app.update.auto": "false",
    "app.update.enabled": "false",
    "browser.download.manager.showWhenStarting": "false",
    "browser.EULA.override": "true",
    "browser.EULA.3.accepted": "true",
    "browser.link.open_external": "2",
    "browser.link.open_newwindow": "2",
    "browser.offline": "false",
    "browser.safebrowsing.enabled": "false",
    "browser.search.update": "false",
    "extensions.blocklist.enabled": "false",
    "browser.sessionstore.resume_from_crash": "false",
    "browser.shell.checkDefaultBrowser": "false",
    "browser.tabs.warnOnClose": "false",
    "browser.tabs.warnOnOpen": "false",
    "browser.startup.page": "0",
    "browser.safebrowsing.malware.enabled": "false",
    "startup.homepage_welcome_url": '"about:blank"',
    "devtools.errorconsole.enabled": "true",
    "dom.disable_open_during_load": "false",
    "extensions.autoDisableScopes": 10,
    "extensions.logging.enabled": "true",
    "extensions.update.enabled": "false",
    "extensions.update.notifyUser": "false",
    "network.manage-offline-status": "false",
    "network.http.max-connections-per-server": "10",
    "network.http.phishy-userpass-length": "255",
    "offline-apps.allow_by_default": "true",
    "prompts.tab_modal.enabled": "false",
    "security.fileuri.origin_policy": "3",
    "security.fileuri.strict_origin_policy": "false",
    "security.warn_entering_secure": "false",
    "security.warn_entering_secure.show_once": "false",
    "security.warn_entering_weak": "false",
    "security.warn_entering_weak.show_once": "false",
    "security.warn_leaving_secure": "false",
    "security.warn_leaving_secure.show_once": "false",
    "security.warn_submit_insecure": "false",
    "security.warn_viewing_mixed": "false",
    "security.warn_viewing_mixed.show_once": "false",
    "signon.rememberSignons": "false",
    "toolkit.networkmanager.disable": "true",
    "toolkit.telemetry.enabled": "false",
    "toolkit.telemetry.prompted": "2",
    "toolkit.telemetry.rejected": "true",
    "javascript.options.showInConsole": "true",
    "browser.dom.window.dump.enabled": "true",
    webdriver_accept_untrusted_certs: "true",
    webdriver_enable_native_events: "true",
    webdriver_assume_untrusted_issuer: "true",
    "dom.max_script_run_time": "30",
  } as Record<string, any>,
};

function isValidAOMAddonId(s: string): boolean {
  return /^(\{[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\}|[a-z0-9-._]*@[a-z0-9-._]+)$/i.test(
    s || "",
  );
}

function getID(manifest: any): string | null {
  if (manifest.id) {
    return isValidAOMAddonId(manifest.id) ? manifest.id : null;
  }

  if (manifest.name && typeof manifest.name === "string") {
    const id = `@${manifest.name}`;
    return isValidAOMAddonId(id) ? id : null;
  }

  return null;
}

function unprefix(root: any, node: string, prefix: string): any {
  return root[`${prefix}:${node}`] || root[node];
}

function parseOptions(
  opts?: ConstructorOptions | string | null,
): ConstructorOptions {
  if (typeof opts === "string") {
    return { profileDirectory: opts };
  }
  return opts || {};
}

function isNotLockFile(filePath: string): boolean {
  const file = path.basename(filePath);
  return !/^(parent\.lock|lock|\.parentlock)$/.test(file);
}

const ffValues: Record<string, number> = {
  direct: 0,
  manual: 1,
  pac: 2,
  system: 3,
};

/**
 * Firefox Profile
 */
export class FirefoxProfile {
  profileDir: string;
  defaultPreferences: Record<string, any>;
  _deleteOnExit: boolean;
  _deleteZippedProfile: boolean;
  _preferencesModified: boolean;
  extensionsDir: string;
  userPrefs: string;
  onExit: () => void;
  onSigInt: () => void;

  static Finder = ProfileFinder;

  /**
   * Initialize a new instance of a Firefox Profile.
   *
   * Note that this function uses filesystem sync functions to copy an existing profile (id profileDirectory is provided)
   * which is not optimized.
   * If you need optimized async version, use `FirefoxProfile.copy(profileDirectory, cb);`
   *
   * @param options optional.
   *
   * If it is an object, it can contain the following option:
   * * profileDirectory: the profile to copy. Not recommended: use FirefoxProfile.copy instead
   * * destinationDirectory: where the profile will be stored. If not provided,
   *    a tmp directory will be used WARNING: if the tmp directory will be deleted when the process will terminate.
   *
   * if it is a string it will copy the directory synchronously
   *   (not recommended at all, kept for backward compatibility).
   */
  constructor(options?: ConstructorOptions | string | null) {
    const opts = parseOptions(options);
    const hasDestDir = !!opts.destinationDirectory;
    this.profileDir = opts.profileDirectory || "";
    this.defaultPreferences = { ...config.DEFAULT_PREFERENCES };
    this._deleteOnExit = !hasDestDir;
    this._deleteZippedProfile = true;
    this._preferencesModified = false;

    if (!this.profileDir) {
      this.profileDir = opts.destinationDirectory || this._createTempFolder();
    } else {
      const tmpDir =
        opts.destinationDirectory || this._createTempFolder("copy-");
      fs.copySync(opts.profileDirectory as string, tmpDir, {
        clobber: true,
        filter: isNotLockFile,
      });
      this.profileDir = tmpDir;
    }
    this.extensionsDir = path.join(this.profileDir, "extensions");
    this.userPrefs = path.join(this.profileDir, "user.js");
    if (fs.pathExistsSync(this.userPrefs)) {
      this._readExistingUserjs();
    }
    this.onExit = () => {
      if (this._deleteOnExit) {
        this._cleanOnExit();
      }
    };

    this.onSigInt = () => {
      process.exit(130);
    };
    process.addListener("exit", this.onExit);
    process.addListener("SIGINT", this.onSigInt);
  }

  _copy(profileDirectory: string, cb?: (err: Error | null) => void): void {
    fs.copy(
      profileDirectory,
      this.profileDir,
      {
        clobber: true,
        filter: isNotLockFile,
      },
      cb,
    );
  }

  static async _copyAsync(
    options: ConstructorOptions | string | null | undefined,
  ): Promise<FirefoxProfile> {
    const opts = parseOptions(options);
    if (!opts.profileDirectory) {
      throw new Error(
        "firefoxProfile: .copy() requires profileDirectory option",
      );
    }
    const profile = new FirefoxProfile({
      profileDirectory: opts.profileDirectory,
      destinationDirectory: opts.destinationDirectory,
    });
    await new Promise<void>((resolve, reject) => {
      profile._copy(opts.profileDirectory as string, (err) =>
        err ? reject(err) : resolve(),
      );
    });
    return profile;
  }

  /**
   * creates a profile Profile from an existing firefox profile directory asynchronously
   *
   * @param options
   *
   * if it is an object, the following properties are available:
   * * profileDirectory - required - the profile to copy.
   * * destinationDirectory: where the profile will be stored. If not provided,
   *    a tmp directory will be used. WARNING: if the tmp directory will be deleted when the process exits.
   */
  static copy(
    options: ConstructorOptions | string | null | undefined,
    cb: (err: Error | null, profile?: FirefoxProfile) => void,
  ): void;
  static copy(
    options?: ConstructorOptions | string | null,
  ): Promise<FirefoxProfile>;
  static copy(
    options?: ConstructorOptions | string | null,
    cb?: (err: Error | null, profile?: FirefoxProfile) => void,
  ): Promise<FirefoxProfile> | undefined {
    const promise = FirefoxProfile._copyAsync(options);
    if (cb) {
      promise.then(
        (res) => cb(null, res),
        (err) => cb(err),
      );
      return;
    }
    return promise;
  }

  static async _copyFromUserProfileAsync(
    opts: CopyFromUserProfileOptions,
  ): Promise<FirefoxProfile> {
    if (!opts?.name) {
      throw new Error(
        "firefoxProfile: .copyFromUserProfile() requires a name options",
      );
    }
    const finder = new ProfileFinder(opts.userProfilePath);
    const profilePath = await new Promise<string>((resolve, reject) => {
      finder.getPath(opts.name, (err, path) =>
        err || !path
          ? reject(err || new Error(`cannot find profile ${opts.name}`))
          : resolve(path),
      );
    });
    return FirefoxProfile._copyAsync({
      destinationDirectory: opts.destinationDirectory,
      profileDirectory: profilePath,
    });
  }

  /**
   * copy a profile from the current user profile
   *
   * @param opts an object with the following properties:
   *      - name: property is mandatory.
   *      - userProfilePath optional and passed to Finder constructor.
   *      - destinationDirectory optional
   */
  static copyFromUserProfile(
    opts: CopyFromUserProfileOptions,
    cb: (err: Error | null, profile?: FirefoxProfile) => void,
  ): void;
  static copyFromUserProfile(
    opts: CopyFromUserProfileOptions,
  ): Promise<FirefoxProfile>;
  static copyFromUserProfile(
    opts: CopyFromUserProfileOptions,
    cb?: (err: Error | null, profile?: FirefoxProfile) => void,
  ): Promise<FirefoxProfile> | undefined {
    const promise = FirefoxProfile._copyFromUserProfileAsync(opts);
    if (cb) {
      promise.then(
        (res) => cb(null, res),
        (err) => cb(err),
      );
      return;
    }
    return promise;
  }

  /**
   * Deletes the profile directory asynchronously.
   *
   * Call it only if you do not need the profile. Otherwise use at your own risk.
   *
   * @param cb a callback function with boolean parameter (false if the dir is not found)
   *        that will be called when the profileDir is deleted
   */
  deleteDir(cb?: () => void): void {
    process.removeListener("exit", this.onExit);
    process.removeListener("SIGINT", this.onSigInt);
    this.shouldDeleteOnExit(false);
    if (fs.existsSync(this.profileDir)) {
      fs.removeSync(this.profileDir);
    }

    cb?.();
  }

  /**
   * called on exit to delete the profile directory synchronously.
   *
   * this function is automatically called by default (= if willDeleteOnExit() returns true) if a tmp directory is used
   *
   * should not be called directly. process.on('exit') cannot be asynchronous: async code is not called
   */
  _cleanOnExit(): void {
    if (fs.existsSync(this.profileDir)) {
      try {
        if (fs.rmSync) {
          fs.rmSync(this.profileDir, { recursive: true, force: true });
        } else {
          fs.removeSync(this.profileDir);
        }
      } catch (e) {
        console.warn(
          "[firefox-profile] cannot delete profileDir on exit",
          this.profileDir,
          e,
        );
      }
    }
  }

  /**
   * Specify if the profile Directory should be deleted on process.exit()
   *
   * Note: by default:
   * * if the constructor is called without param: the new profile directory is deleted
   * * if the constructor is called with param (path to profile dir): the dir is copied at init and the copy is deleted on exit
   *
   * @param bool true if should delete on exit
   */
  shouldDeleteOnExit(bool: boolean): void {
    this._deleteOnExit = bool;
  }

  /**
   * returns true if the profile directory will be deleted on process.exit()
   *
   * @returns true if (default)
   */
  willDeleteOnExit(): boolean {
    return this._deleteOnExit;
  }

  /**
   * Set a user preference.
   *
   * Any modification to the user preference can be persisted using this.updatePreferences()
   * If this.setPreference() is called before calling this.encoded(), then this.updatePreferences()
   * is automatically called.
   * For a comprehensive list of preference keys, see http://kb.mozillazine.org/About:config_entries
   *
   * @param key - the user preference key
   * @param value - the user preference value
   * @see http://kb.mozillazine.org/About:config_entries about:config
   */
  setPreference(key: string, value: boolean | string | number): void {
    let cleanValue = "";
    if (value === true) {
      cleanValue = "true";
    } else if (value === false) {
      cleanValue = "false";
    } else if (typeof value === "string") {
      cleanValue = JSON.stringify(value);
    } else {
      cleanValue = Number.parseInt(String(value), 10).toString();
    }
    this.defaultPreferences[key] = cleanValue;
    this._preferencesModified = true;
  }

  async _addExtensionAsync(extension: string): Promise<AddonDetails> {
    return new Promise((resolve, reject) => {
      this._installExtension(extension, (err, details) =>
        err ? reject(err) : resolve(details as AddonDetails),
      );
    });
  }

  /**
   * Add an extension to the profile.
   *
   * @param extension - path to a xpi extension file or a unziped extension folder
   * @param cb - the callback function to call when the extension is added
   */
  addExtension(
    extension: string,
    cb: (err: Error | null, addonDetails?: AddonDetails) => void,
  ): void;
  addExtension(extension: string): Promise<AddonDetails>;
  addExtension(
    extension: string,
    cb?: (err: Error | null, addonDetails?: AddonDetails) => void,
  ): Promise<AddonDetails> | undefined {
    const promise = this._addExtensionAsync(extension);
    if (cb) {
      promise.then(
        (res) => cb(null, res),
        (err) => cb(err),
      );
      return;
    }
    return promise;
  }

  async _addExtensionsAsync(extensions: string[]): Promise<void> {
    const addExtension = util.promisify(this.addExtension.bind(this));
    const promises = extensions.map((extension) =>
      addExtension(path.normalize(extension)),
    );
    await Promise.all(promises);
  }

  /**
   * Add mutliple extensions to the profile.
   *
   * @param extensions - arrays of paths to xpi extension files or unziped extension folders
   * @param cb - the callback function to call when the extension is added
   */
  addExtensions(extensions: string[], cb: (err?: Error | null) => void): void;
  addExtensions(extensions: string[]): Promise<void>;
  addExtensions(
    extensions: string[],
    cb?: (err?: Error | null) => void,
  ): Promise<void> | void {
    const promise = this._addExtensionsAsync(extensions);
    if (cb) {
      promise.then(
        () => cb(null),
        (err) => cb(err),
      );
      return;
    }
    return promise;
  }

  /**
   * Save user preferences to the user.js profile file.
   *
   * updatePreferences() is automatically called when encoded() is called
   * (if needed = if setPreference() was called before calling encoded())
   */
  updatePreferences(): void {
    this._writeUserPrefs(this.defaultPreferences);
  }

  /**
   * @returns path of the profile extension directory
   */
  path(): string {
    return this.profileDir;
  }

  /**
   * @returns true if webdriver can accept untrusted certificates
   */
  canAcceptUntrustedCerts(): boolean {
    return this._sanitizePref(
      this.defaultPreferences.webdriver_accept_untrusted_certs,
    );
  }

  /**
   * If not explicitly set, default: true
   *
   * @param val to accept untrusted certificates, false otherwise.
   */
  setAcceptUntrustedCerts(val: boolean): void {
    this.defaultPreferences.webdriver_accept_untrusted_certs = val;
  }

  /**
   * @returns true if webdriver can assume untrusted certificate issuer
   */
  canAssumeUntrustedCertIssuer(): boolean {
    return this._sanitizePref(
      this.defaultPreferences.webdriver_assume_untrusted_issuer,
    );
  }

  /**
   * If not explicitly set, default: true
   *
   * @param val to make webdriver assume untrusted issuer.
   */
  setAssumeUntrustedCertIssuer(val: boolean): void {
    this.defaultPreferences.webdriver_assume_untrusted_issuer = val;
  }

  /**
   * @returns true if native events are enabled
   */
  nativeEventsEnabled(): boolean {
    return this._sanitizePref(
      this.defaultPreferences.webdriver_enable_native_events,
    );
  }

  /**
   * If not explicitly set, default: true
   *
   * @param val true to enable native events.
   */
  setNativeEventsEnabled(val: boolean): void {
    this.defaultPreferences.webdriver_enable_native_events = val;
  }

  async _encodedAsync(): Promise<string> {
    if (this._preferencesModified) {
      this.updatePreferences();
    }

    const zip = new AdmZip();
    zip.addLocalFolder(path.resolve(this.profileDir));
    return zip.toBuffer().toString("base64");
  }

  /**
   * return zipped, base64 encoded string of the profile directory
   * for use with remote WebDriver JSON wire protocol
   *
   * @param cb a callback function with first param: an error, and 2nd param: a zipped, base64 encoded string of the profile directory
   */
  encoded(cb: (err: any, encodedProfile?: string) => void): void;
  encoded(): Promise<string>;
  encoded(
    cb?: (err: any, encodedProfile?: string) => void,
  ): Promise<string> | undefined {
    const promise = this._encodedAsync();
    if (cb) {
      promise.then(
        (res) => cb(null, res),
        (err) => cb(err),
      );
      return;
    }
    return promise;
  }

  encode(cb: (err: any, encodedProfile?: string) => void): void;
  encode(): Promise<string>;
  encode(
    cb?: (err: any, encodedProfile?: string) => void,
  ): Promise<string> | undefined {
    if (cb) {
      this.encoded(cb);
      return;
    }
    return this.encoded();
  }

  /**
   * Set network proxy settings.
   *
   * The parameter `proxy` is a hash which structure depends on the value of mandatory `proxyType` key,
   * which takes one of the following string values:
   *
   * * `direct` - direct connection (no proxy)
   * * `system` - use operating system proxy settings
   * * `pac` - use automatic proxy configuration set based on the value of `autoconfigUrl` key
   * * `manual` - manual proxy settings defined separately for different protocols using values from following keys:
   * `ftpProxy`, `httpProxy`, `sslProxy`, `socksProxy`
   *
   * Examples:
   *
   * * set automatic proxy:
   *
   *      profile.setProxy({
   *          proxyType: 'pac',
   *          autoconfigUrl: 'http://myserver/proxy.pac'
   *      });
   *
   * * set manual http proxy:
   *
   *      profile.setProxy({
   *          proxyType: 'manual',
   *          httpProxy: '127.0.0.1:8080'
   *      });
   *
   * * set manual http and https proxy:
   *
   *      profile.setProxy({
   *          proxyType: 'manual',
   *          httpProxy: '127.0.0.1:8080',
   *          sslProxy: '127.0.0.1:8080'
   *      });
   *
   * @param proxy a proxy hash, mandatory key `proxyType`
   */
  setProxy(proxy: ProxySettings): void {
    if (!proxy?.proxyType) {
      throw new Error("firefoxProfile: not a valid proxy type");
    }
    this.setPreference("network.proxy.type", ffValues[proxy.proxyType]);
    switch (proxy.proxyType) {
      case "manual":
        if (proxy.noProxy) {
          this.setPreference("network.proxy.no_proxies_on", proxy.noProxy);
        }
        this._setManualProxyPreference("ftp", proxy.ftpProxy);
        this._setManualProxyPreference("http", proxy.httpProxy);
        this._setManualProxyPreference("ssl", proxy.sslProxy);
        this._setManualProxyPreference("socks", proxy.socksProxy);
        break;
      case "pac":
        this.setPreference(
          "network.proxy.autoconfig_url",
          proxy.autoconfigUrl || proxy.autoConfigUrl,
        );
        break;
    }
  }

  _writeUserPrefs(userPrefs: Record<string, any>): void {
    let content = "";
    for (const val of Object.keys(userPrefs)) {
      content = `${content}user_pref("${val}", ${userPrefs[val]});\n`;
    }
    fs.writeFileSync(this.userPrefs, content);
  }

  _readExistingUserjs(): void {
    const regExp = /user_pref\(['"](.*?)['"],\s*(.*)\)/;
    const contentLines = fs.readFileSync(this.userPrefs, "utf8").split("\n");
    for (const line of contentLines) {
      const found = line.match(regExp);
      if (found) {
        this.defaultPreferences[found[1]] = found[2];
      }
    }
  }

  _installExtension(
    addonPath: string,
    cb: (err: Error | null, addonDetails?: AddonDetails) => void,
  ): void {
    let tmpDir: string | null = null;
    let xpiFile: string | null = null;
    const self = this;
    let addon = addonPath;

    if (addon.slice(-4) === ".xpi") {
      tmpDir = this._createTempFolder(addon.split(path.sep).pop());
      const zip = new AdmZip(addon);
      zip.extractAllTo(tmpDir, true);
      xpiFile = addon;
      addon = tmpDir;
    }

    this._addonDetails(addon, (err, addonDetails) => {
      if (err || !addonDetails) {
        cb(
          err ||
            new Error("FirefoxProfile: the addon details could not be found!"),
        );
        return;
      }
      const addonId = getID(addonDetails);
      const unpack =
        addonDetails.unpack === undefined ? true : addonDetails.unpack;

      if (!addonId) {
        cb(new Error("FirefoxProfile: the addon id could not be found!"));
        return;
      }
      const addonPath = path.join(self.extensionsDir, path.sep, addonId);
      util.callbackify(async function run() {
        await fs.mkdirp(self.extensionsDir);
        if (!unpack && xpiFile) {
          await fs.copy(xpiFile, `${addonPath}.xpi`);
        } else {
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

  _addonDetails(
    addonPath: string,
    cb: (err: Error | null, details?: AddonDetails) => void,
  ): void {
    const details: AddonDetails = {
      id: null,
      name: null,
      unpack: true,
      version: null,
      isNative: false,
    };

    function getNamespaceId(doc: any, url: string): string | null {
      const namespaces = doc[Object.keys(doc)[0]].$;
      for (const prefix of Object.keys(namespaces)) {
        if (namespaces[prefix] === url) {
          return prefix.replace("xmlns:", "");
        }
      }
      return null;
    }

    let doc: Buffer;
    try {
      doc = fs.readFileSync(path.join(addonPath, "install.rdf"));
    } catch (_e) {
      try {
        let webExtManifest = JSON.parse(
          fs.readFileSync(path.join(addonPath, "manifest.json"), "utf8"),
        );
        details.unpack = false;

        webExtManifest = webExtManifest || {};

        details.id = webExtManifest.browser_specific_settings?.gecko?.id;
        if (!details.id) {
          details.id = webExtManifest.applications?.gecko?.id;
        }

        details.name = webExtManifest.name;
        details.version = webExtManifest.version;
        cb?.(null, details);
        return;
      } catch (_e2) {
        let manifest: any;
        try {
          manifest = JSON.parse(
            fs.readFileSync(path.join(addonPath, "package.json"), "utf8"),
          );
        } catch (_e3) {
          manifest = {};
        }

        details.unpack = false;
        details.isNative = true;
        for (const prop of Object.keys(details)) {
          if (manifest[prop] !== undefined) {
            (details as any)[prop] = manifest[prop];
          }
        }

        cb?.(null, details);
        return;
      }
    }

    parseString(doc, (err: any, parsedDoc: any) => {
      if (err) {
        cb?.(null, details);
        return;
      }
      const em = getNamespaceId(
        parsedDoc,
        "http://www.mozilla.org/2004/em-rdf#",
      );
      const rdf = getNamespaceId(
        parsedDoc,
        "http://www.w3.org/1999/02/22-rdf-syntax-ns#",
      );
      const rdfNode = unprefix(parsedDoc, "RDF", rdf);
      let description = unprefix(rdfNode, "Description", rdf);

      if (description?.[0]) {
        description = description[0];
      }
      if (description?.$) {
        for (const attr of Object.keys(description.$)) {
          const cleanAttr = attr.replace(`${em || ""}:`, "");
          if ((details as any)[cleanAttr] !== undefined) {
            (details as any)[cleanAttr] = description.$[attr];
          }
        }
      }
      if (description) {
        for (const attr of Object.keys(description)) {
          const cleanAttr = attr.replace(`${em || ""}:`, "");
          if ((details as any)[cleanAttr] !== undefined && attr !== "$") {
            (details as any)[cleanAttr] = this._sanitizePref(
              description[attr][0],
            );
          }
        }
      }

      cb?.(null, details);
    });
  }

  _createTempFolder(prefix?: string): string {
    return `${fs.mkdtempSync(path.resolve(os.tmpdir(), prefix || "firefox-profile"))}/`;
  }

  _sanitizePref(val: any): any {
    if (val === "true") {
      return true;
    }
    if (val === "false") {
      return false;
    }
    return val;
  }

  _setManualProxyPreference(key: string, setting?: string): void {
    if (!setting || setting === "") {
      return;
    }
    const hostDetails = setting.split(":");
    this.setPreference(`network.proxy.${key}`, hostDetails[0]);
    if (hostDetails[1]) {
      this.setPreference(
        `network.proxy.${key}_port`,
        Number.parseInt(hostDetails[1], 10),
      );
    }
  }
}

export default FirefoxProfile;
export { FirefoxProfile as "module.exports" };
