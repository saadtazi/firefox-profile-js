export declare function locateUserDirectory(platform?: string): string;
export declare class ProfileFinder {
    directory: string;
    hasReadProfiles: boolean;
    profiles: any[];
    static locateUserDirectory: typeof locateUserDirectory;
    constructor(directory?: string);
    readProfiles(cb: (err: Error | null, profiles?: any[]) => void): void;
    getPath(name: string, cb?: (err: Error | null, path?: string) => void): string | undefined;
}
export default ProfileFinder;
//# sourceMappingURL=profile_finder.d.ts.map