import ProfileFinder from './profile_finder.js';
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
    proxyType: 'direct';
}
export interface SystemProxySettings {
    proxyType: 'system';
}
export interface AutomaticProxySettings {
    proxyType: 'pac';
    autoconfigUrl: string;
    autoConfigUrl?: string;
}
export interface ManualProxySettings {
    proxyType: 'manual';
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
    constructor(options?: ConstructorOptions | string | null);
    _copy(profileDirectory: string, cb?: (err: Error | null) => void): void;
    static copy(options: ConstructorOptions | string | null | undefined, cb: (err: Error | null, profile?: FirefoxProfile) => void): void;
    static copyFromUserProfile(opts: CopyFromUserProfileOptions, cb: (err: Error | null, profile?: FirefoxProfile) => void): void;
    deleteDir(cb?: () => void): void;
    _cleanOnExit(): void;
    shouldDeleteOnExit(bool: boolean): void;
    willDeleteOnExit(): boolean;
    setPreference(key: string, value: boolean | string | number): void;
    addExtension(extension: string, cb: (err: Error | null, addonDetails?: AddonDetails) => void): void;
    addExtensions(extensions: string[], cb: (err?: Error | null) => void): void;
    updatePreferences(): void;
    path(): string;
    canAcceptUntrustedCerts(): boolean;
    setAcceptUntrustedCerts(val: boolean): void;
    canAssumeUntrustedCertIssuer(): boolean;
    setAssumeUntrustedCertIssuer(val: boolean): void;
    nativeEventsEnabled(): boolean;
    setNativeEventsEnabled(val: boolean): void;
    encoded(cb: (err: any, encodedProfile?: string) => void): void;
    encode: (cb: (err: any, encodedProfile?: string) => void) => void;
    setProxy(proxy: ProxySettings): void;
    _writeUserPrefs(userPrefs: Record<string, any>): void;
    _readExistingUserjs(): void;
    _installExtension(addon: string, cb: (err: Error | null, addonDetails?: AddonDetails) => void): void;
    _addonDetails(addonPath: string, cb: (err: Error | null, details?: AddonDetails) => void): void;
    _createTempFolder(prefix?: string): string;
    _sanitizePref(val: any): any;
    _setManualProxyPreference(key: string, setting?: string): void;
}
export default FirefoxProfile;
//# sourceMappingURL=firefox_profile.d.ts.map