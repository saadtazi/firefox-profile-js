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
export type ProxySettings = NoProxySettings | SystemProxySettings | AutomaticProxySettings | ManualProxySettings;
export interface AddonDetails {
    id: string | null;
    name: string | null;
    version: string | null;
    unpack: boolean;
    isNative: boolean;
}
/**
 * Firefox Profile
 */
export declare class FirefoxProfile {
    profileDir: string;
    defaultPreferences: Record<string, any>;
    _deleteOnExit: boolean;
    _deleteZippedProfile: boolean;
    _preferencesModified: boolean;
    extensionsDir: string;
    userPrefs: string;
    onExit: () => void;
    onSigInt: () => void;
    static Finder: typeof ProfileFinder;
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
    constructor(options?: ConstructorOptions | string | null);
    _copy(profileDirectory: string, cb?: (err: Error | null) => void): void;
    static _copyAsync(options: ConstructorOptions | string | null | undefined): Promise<FirefoxProfile>;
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
    static copy(options: ConstructorOptions | string | null | undefined, cb: (err: Error | null, profile?: FirefoxProfile) => void): void;
    static copy(options?: ConstructorOptions | string | null): Promise<FirefoxProfile>;
    static _copyFromUserProfileAsync(opts: CopyFromUserProfileOptions): Promise<FirefoxProfile>;
    /**
     * copy a profile from the current user profile
     *
     * @param opts an object with the following properties:
     *      - name: property is mandatory.
     *      - userProfilePath optional and passed to Finder constructor.
     *      - destinationDirectory optional
     */
    static copyFromUserProfile(opts: CopyFromUserProfileOptions, cb: (err: Error | null, profile?: FirefoxProfile) => void): void;
    static copyFromUserProfile(opts: CopyFromUserProfileOptions): Promise<FirefoxProfile>;
    /**
     * Deletes the profile directory asynchronously.
     *
     * Call it only if you do not need the profile. Otherwise use at your own risk.
     *
     * @param cb a callback function with boolean parameter (false if the dir is not found)
     *        that will be called when the profileDir is deleted
     */
    deleteDir(cb?: () => void): void;
    /**
     * called on exit to delete the profile directory synchronously.
     *
     * this function is automatically called by default (= if willDeleteOnExit() returns true) if a tmp directory is used
     *
     * should not be called directly. process.on('exit') cannot be asynchronous: async code is not called
     */
    _cleanOnExit(): void;
    /**
     * Specify if the profile Directory should be deleted on process.exit()
     *
     * Note: by default:
     * * if the constructor is called without param: the new profile directory is deleted
     * * if the constructor is called with param (path to profile dir): the dir is copied at init and the copy is deleted on exit
     *
     * @param bool true if should delete on exit
     */
    shouldDeleteOnExit(bool: boolean): void;
    /**
     * returns true if the profile directory will be deleted on process.exit()
     *
     * @returns true if (default)
     */
    willDeleteOnExit(): boolean;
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
    setPreference(key: string, value: boolean | string | number): void;
    _addExtensionAsync(extension: string): Promise<AddonDetails>;
    /**
     * Add an extension to the profile.
     *
     * @param extension - path to a xpi extension file or a unziped extension folder
     * @param cb - the callback function to call when the extension is added
     */
    addExtension(extension: string, cb: (err: Error | null, addonDetails?: AddonDetails) => void): void;
    addExtension(extension: string): Promise<AddonDetails>;
    _addExtensionsAsync(extensions: string[]): Promise<void>;
    /**
     * Add mutliple extensions to the profile.
     *
     * @param extensions - arrays of paths to xpi extension files or unziped extension folders
     * @param cb - the callback function to call when the extension is added
     */
    addExtensions(extensions: string[], cb: (err?: Error | null) => void): void;
    addExtensions(extensions: string[]): Promise<void>;
    /**
     * Save user preferences to the user.js profile file.
     *
     * updatePreferences() is automatically called when encoded() is called
     * (if needed = if setPreference() was called before calling encoded())
     */
    updatePreferences(): void;
    /**
     * @returns path of the profile extension directory
     */
    path(): string;
    /**
     * @returns true if webdriver can accept untrusted certificates
     */
    canAcceptUntrustedCerts(): boolean;
    /**
     * If not explicitly set, default: true
     *
     * @param val to accept untrusted certificates, false otherwise.
     */
    setAcceptUntrustedCerts(val: boolean): void;
    /**
     * @returns true if webdriver can assume untrusted certificate issuer
     */
    canAssumeUntrustedCertIssuer(): boolean;
    /**
     * If not explicitly set, default: true
     *
     * @param val to make webdriver assume untrusted issuer.
     */
    setAssumeUntrustedCertIssuer(val: boolean): void;
    /**
     * @returns true if native events are enabled
     */
    nativeEventsEnabled(): boolean;
    /**
     * If not explicitly set, default: true
     *
     * @param val true to enable native events.
     */
    setNativeEventsEnabled(val: boolean): void;
    _encodedAsync(): Promise<string>;
    /**
     * return zipped, base64 encoded string of the profile directory
     * for use with remote WebDriver JSON wire protocol
     *
     * @param cb a callback function with first param: an error, and 2nd param: a zipped, base64 encoded string of the profile directory
     */
    encoded(cb: (err: any, encodedProfile?: string) => void): void;
    encoded(): Promise<string>;
    encode(cb: (err: any, encodedProfile?: string) => void): void;
    encode(): Promise<string>;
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
    setProxy(proxy: ProxySettings): void;
    _writeUserPrefs(userPrefs: Record<string, any>): void;
    _readExistingUserjs(): void;
    _installExtension(addonPath: string, cb: (err: Error | null, addonDetails?: AddonDetails) => void): void;
    _addonDetails(addonPath: string, cb: (err: Error | null, details?: AddonDetails) => void): void;
    _createTempFolder(prefix?: string): string;
    _sanitizePref(val: any): any;
    _setManualProxyPreference(key: string, setting?: string): void;
}
export default FirefoxProfile;
export { FirefoxProfile as "module.exports" };
//# sourceMappingURL=firefox_profile.d.ts.map