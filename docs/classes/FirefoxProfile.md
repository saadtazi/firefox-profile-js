[**firefox-profile**](../README.md)

***

[firefox-profile](../README.md) / FirefoxProfile

# Class: FirefoxProfile

Defined in: [firefox\_profile.ts:155](https://github.com/saadtazi/firefox-profile-js/blob/397ac534b95834251cbca52d6966e3a6729ab36c/src/firefox_profile.ts#L155)

Firefox Profile

## Constructors

### Constructor

> **new FirefoxProfile**(`options?`): `FirefoxProfile`

Defined in: [firefox\_profile.ts:185](https://github.com/saadtazi/firefox-profile-js/blob/397ac534b95834251cbca52d6966e3a6729ab36c/src/firefox_profile.ts#L185)

Initialize a new instance of a Firefox Profile.

Note that this function uses filesystem sync functions to copy an existing profile (id profileDirectory is provided)
which is not optimized.
If you need optimized async version, use `FirefoxProfile.copy(profileDirectory, cb);`

#### Parameters

##### options?

[`ConstructorOptions`](../interfaces/ConstructorOptions.md) \| `string`

optional.

If it is an object, it can contain the following option:
* profileDirectory: the profile to copy. Not recommended: use FirefoxProfile.copy instead
* destinationDirectory: where the profile will be stored. If not provided,
   a tmp directory will be used WARNING: if the tmp directory will be deleted when the process will terminate.

if it is a string it will copy the directory synchronously
  (not recommended at all, kept for backward compatibility).

#### Returns

`FirefoxProfile`

## Properties

### \_deleteOnExit

> **\_deleteOnExit**: `boolean`

Defined in: [firefox\_profile.ts:158](https://github.com/saadtazi/firefox-profile-js/blob/397ac534b95834251cbca52d6966e3a6729ab36c/src/firefox_profile.ts#L158)

***

### \_deleteZippedProfile

> **\_deleteZippedProfile**: `boolean`

Defined in: [firefox\_profile.ts:159](https://github.com/saadtazi/firefox-profile-js/blob/397ac534b95834251cbca52d6966e3a6729ab36c/src/firefox_profile.ts#L159)

***

### \_preferencesModified

> **\_preferencesModified**: `boolean`

Defined in: [firefox\_profile.ts:160](https://github.com/saadtazi/firefox-profile-js/blob/397ac534b95834251cbca52d6966e3a6729ab36c/src/firefox_profile.ts#L160)

***

### defaultPreferences

> **defaultPreferences**: `Record`\<`string`, `any`\>

Defined in: [firefox\_profile.ts:157](https://github.com/saadtazi/firefox-profile-js/blob/397ac534b95834251cbca52d6966e3a6729ab36c/src/firefox_profile.ts#L157)

***

### encode

> **encode**: \{(`cb`): `void`; (): `Promise`\<`string`\>; \}

Defined in: [firefox\_profile.ts:545](https://github.com/saadtazi/firefox-profile-js/blob/397ac534b95834251cbca52d6966e3a6729ab36c/src/firefox_profile.ts#L545)

#### Call Signature

> (`cb`): `void`

return zipped, base64 encoded string of the profile directory
for use with remote WebDriver JSON wire protocol

##### Parameters

###### cb

(`err`, `encodedProfile?`) => `void`

a callback function with first param: an error, and 2nd param: a zipped, base64 encoded string of the profile directory

##### Returns

`void`

#### Call Signature

> (): `Promise`\<`string`\>

return zipped, base64 encoded string of the profile directory
for use with remote WebDriver JSON wire protocol

##### Returns

`Promise`\<`string`\>

***

### extensionsDir

> **extensionsDir**: `string`

Defined in: [firefox\_profile.ts:161](https://github.com/saadtazi/firefox-profile-js/blob/397ac534b95834251cbca52d6966e3a6729ab36c/src/firefox_profile.ts#L161)

***

### onExit

> **onExit**: () => `void`

Defined in: [firefox\_profile.ts:163](https://github.com/saadtazi/firefox-profile-js/blob/397ac534b95834251cbca52d6966e3a6729ab36c/src/firefox_profile.ts#L163)

#### Returns

`void`

***

### onSigInt

> **onSigInt**: () => `void`

Defined in: [firefox\_profile.ts:164](https://github.com/saadtazi/firefox-profile-js/blob/397ac534b95834251cbca52d6966e3a6729ab36c/src/firefox_profile.ts#L164)

#### Returns

`void`

***

### profileDir

> **profileDir**: `string`

Defined in: [firefox\_profile.ts:156](https://github.com/saadtazi/firefox-profile-js/blob/397ac534b95834251cbca52d6966e3a6729ab36c/src/firefox_profile.ts#L156)

***

### userPrefs

> **userPrefs**: `string`

Defined in: [firefox\_profile.ts:162](https://github.com/saadtazi/firefox-profile-js/blob/397ac534b95834251cbca52d6966e3a6729ab36c/src/firefox_profile.ts#L162)

***

### Finder

> `static` **Finder**: *typeof* `ProfileFinder` = `ProfileFinder`

Defined in: [firefox\_profile.ts:166](https://github.com/saadtazi/firefox-profile-js/blob/397ac534b95834251cbca52d6966e3a6729ab36c/src/firefox_profile.ts#L166)

## Methods

### \_addExtensionAsync()

> **\_addExtensionAsync**(`extension`): `Promise`\<[`AddonDetails`](../interfaces/AddonDetails.md)\>

Defined in: [firefox\_profile.ts:399](https://github.com/saadtazi/firefox-profile-js/blob/397ac534b95834251cbca52d6966e3a6729ab36c/src/firefox_profile.ts#L399)

#### Parameters

##### extension

`string`

#### Returns

`Promise`\<[`AddonDetails`](../interfaces/AddonDetails.md)\>

***

### \_addExtensionsAsync()

> **\_addExtensionsAsync**(`extensions`): `Promise`\<`void`\>

Defined in: [firefox\_profile.ts:422](https://github.com/saadtazi/firefox-profile-js/blob/397ac534b95834251cbca52d6966e3a6729ab36c/src/firefox_profile.ts#L422)

#### Parameters

##### extensions

`string`[]

#### Returns

`Promise`\<`void`\>

***

### \_addonDetails()

> **\_addonDetails**(`addonPath`, `cb`): `void`

Defined in: [firefox\_profile.ts:672](https://github.com/saadtazi/firefox-profile-js/blob/397ac534b95834251cbca52d6966e3a6729ab36c/src/firefox_profile.ts#L672)

#### Parameters

##### addonPath

`string`

##### cb

(`err`, `details?`) => `void`

#### Returns

`void`

***

### \_cleanOnExit()

> **\_cleanOnExit**(): `void`

Defined in: [firefox\_profile.ts:332](https://github.com/saadtazi/firefox-profile-js/blob/397ac534b95834251cbca52d6966e3a6729ab36c/src/firefox_profile.ts#L332)

called on exit to delete the profile directory synchronously.

this function is automatically called by default (= if willDeleteOnExit() returns true) if a tmp directory is used

should not be called directly. process.on('exit') cannot be asynchronous: async code is not called

#### Returns

`void`

***

### \_copy()

> **\_copy**(`profileDirectory`, `cb?`): `void`

Defined in: [firefox\_profile.ts:224](https://github.com/saadtazi/firefox-profile-js/blob/397ac534b95834251cbca52d6966e3a6729ab36c/src/firefox_profile.ts#L224)

#### Parameters

##### profileDirectory

`string`

##### cb?

(`err`) => `void`

#### Returns

`void`

***

### \_createTempFolder()

> **\_createTempFolder**(`prefix?`): `string`

Defined in: [firefox\_profile.ts:774](https://github.com/saadtazi/firefox-profile-js/blob/397ac534b95834251cbca52d6966e3a6729ab36c/src/firefox_profile.ts#L774)

#### Parameters

##### prefix?

`string`

#### Returns

`string`

***

### \_encodedAsync()

> **\_encodedAsync**(): `Promise`\<`string`\>

Defined in: [firefox\_profile.ts:518](https://github.com/saadtazi/firefox-profile-js/blob/397ac534b95834251cbca52d6966e3a6729ab36c/src/firefox_profile.ts#L518)

#### Returns

`Promise`\<`string`\>

***

### \_installExtension()

> **\_installExtension**(`addon`, `cb`): `void`

Defined in: [firefox\_profile.ts:626](https://github.com/saadtazi/firefox-profile-js/blob/397ac534b95834251cbca52d6966e3a6729ab36c/src/firefox_profile.ts#L626)

#### Parameters

##### addon

`string`

##### cb

(`err`, `addonDetails?`) => `void`

#### Returns

`void`

***

### \_readExistingUserjs()

> **\_readExistingUserjs**(): `void`

Defined in: [firefox\_profile.ts:614](https://github.com/saadtazi/firefox-profile-js/blob/397ac534b95834251cbca52d6966e3a6729ab36c/src/firefox_profile.ts#L614)

#### Returns

`void`

***

### \_sanitizePref()

> **\_sanitizePref**(`val`): `any`

Defined in: [firefox\_profile.ts:780](https://github.com/saadtazi/firefox-profile-js/blob/397ac534b95834251cbca52d6966e3a6729ab36c/src/firefox_profile.ts#L780)

#### Parameters

##### val

`any`

#### Returns

`any`

***

### \_setManualProxyPreference()

> **\_setManualProxyPreference**(`key`, `setting?`): `void`

Defined in: [firefox\_profile.ts:791](https://github.com/saadtazi/firefox-profile-js/blob/397ac534b95834251cbca52d6966e3a6729ab36c/src/firefox_profile.ts#L791)

#### Parameters

##### key

`string`

##### setting?

`string`

#### Returns

`void`

***

### \_writeUserPrefs()

> **\_writeUserPrefs**(`userPrefs`): `void`

Defined in: [firefox\_profile.ts:606](https://github.com/saadtazi/firefox-profile-js/blob/397ac534b95834251cbca52d6966e3a6729ab36c/src/firefox_profile.ts#L606)

#### Parameters

##### userPrefs

`Record`\<`string`, `any`\>

#### Returns

`void`

***

### addExtension()

#### Call Signature

> **addExtension**(`extension`, `cb`): `void`

Defined in: [firefox\_profile.ts:411](https://github.com/saadtazi/firefox-profile-js/blob/397ac534b95834251cbca52d6966e3a6729ab36c/src/firefox_profile.ts#L411)

Add an extension to the profile.

##### Parameters

###### extension

`string`

path to a xpi extension file or a unziped extension folder

###### cb

(`err`, `addonDetails?`) => `void`

the callback function to call when the extension is added

##### Returns

`void`

#### Call Signature

> **addExtension**(`extension`): `Promise`\<[`AddonDetails`](../interfaces/AddonDetails.md)\>

Defined in: [firefox\_profile.ts:412](https://github.com/saadtazi/firefox-profile-js/blob/397ac534b95834251cbca52d6966e3a6729ab36c/src/firefox_profile.ts#L412)

Add an extension to the profile.

##### Parameters

###### extension

`string`

path to a xpi extension file or a unziped extension folder

##### Returns

`Promise`\<[`AddonDetails`](../interfaces/AddonDetails.md)\>

***

### addExtensions()

#### Call Signature

> **addExtensions**(`extensions`, `cb`): `void`

Defined in: [firefox\_profile.ts:436](https://github.com/saadtazi/firefox-profile-js/blob/397ac534b95834251cbca52d6966e3a6729ab36c/src/firefox_profile.ts#L436)

Add mutliple extensions to the profile.

##### Parameters

###### extensions

`string`[]

arrays of paths to xpi extension files or unziped extension folders

###### cb

(`err?`) => `void`

the callback function to call when the extension is added

##### Returns

`void`

#### Call Signature

> **addExtensions**(`extensions`): `Promise`\<`void`\>

Defined in: [firefox\_profile.ts:437](https://github.com/saadtazi/firefox-profile-js/blob/397ac534b95834251cbca52d6966e3a6729ab36c/src/firefox_profile.ts#L437)

Add mutliple extensions to the profile.

##### Parameters

###### extensions

`string`[]

arrays of paths to xpi extension files or unziped extension folders

##### Returns

`Promise`\<`void`\>

***

### canAcceptUntrustedCerts()

> **canAcceptUntrustedCerts**(): `boolean`

Defined in: [firefox\_profile.ts:467](https://github.com/saadtazi/firefox-profile-js/blob/397ac534b95834251cbca52d6966e3a6729ab36c/src/firefox_profile.ts#L467)

#### Returns

`boolean`

true if webdriver can accept untrusted certificates

***

### canAssumeUntrustedCertIssuer()

> **canAssumeUntrustedCertIssuer**(): `boolean`

Defined in: [firefox\_profile.ts:485](https://github.com/saadtazi/firefox-profile-js/blob/397ac534b95834251cbca52d6966e3a6729ab36c/src/firefox_profile.ts#L485)

#### Returns

`boolean`

true if webdriver can assume untrusted certificate issuer

***

### deleteDir()

> **deleteDir**(`cb?`): `void`

Defined in: [firefox\_profile.ts:313](https://github.com/saadtazi/firefox-profile-js/blob/397ac534b95834251cbca52d6966e3a6729ab36c/src/firefox_profile.ts#L313)

Deletes the profile directory asynchronously.

Call it only if you do not need the profile. Otherwise use at your own risk.

#### Parameters

##### cb?

() => `void`

a callback function with boolean parameter (false if the dir is not found)
       that will be called when the profileDir is deleted

#### Returns

`void`

***

### encoded()

#### Call Signature

> **encoded**(`cb`): `void`

Defined in: [firefox\_profile.ts:534](https://github.com/saadtazi/firefox-profile-js/blob/397ac534b95834251cbca52d6966e3a6729ab36c/src/firefox_profile.ts#L534)

return zipped, base64 encoded string of the profile directory
for use with remote WebDriver JSON wire protocol

##### Parameters

###### cb

(`err`, `encodedProfile?`) => `void`

a callback function with first param: an error, and 2nd param: a zipped, base64 encoded string of the profile directory

##### Returns

`void`

#### Call Signature

> **encoded**(): `Promise`\<`string`\>

Defined in: [firefox\_profile.ts:535](https://github.com/saadtazi/firefox-profile-js/blob/397ac534b95834251cbca52d6966e3a6729ab36c/src/firefox_profile.ts#L535)

return zipped, base64 encoded string of the profile directory
for use with remote WebDriver JSON wire protocol

##### Returns

`Promise`\<`string`\>

***

### nativeEventsEnabled()

> **nativeEventsEnabled**(): `boolean`

Defined in: [firefox\_profile.ts:503](https://github.com/saadtazi/firefox-profile-js/blob/397ac534b95834251cbca52d6966e3a6729ab36c/src/firefox_profile.ts#L503)

#### Returns

`boolean`

true if native events are enabled

***

### path()

> **path**(): `string`

Defined in: [firefox\_profile.ts:460](https://github.com/saadtazi/firefox-profile-js/blob/397ac534b95834251cbca52d6966e3a6729ab36c/src/firefox_profile.ts#L460)

#### Returns

`string`

path of the profile extension directory

***

### setAcceptUntrustedCerts()

> **setAcceptUntrustedCerts**(`val`): `void`

Defined in: [firefox\_profile.ts:478](https://github.com/saadtazi/firefox-profile-js/blob/397ac534b95834251cbca52d6966e3a6729ab36c/src/firefox_profile.ts#L478)

If not explicitly set, default: true

#### Parameters

##### val

`boolean`

to accept untrusted certificates, false otherwise.

#### Returns

`void`

***

### setAssumeUntrustedCertIssuer()

> **setAssumeUntrustedCertIssuer**(`val`): `void`

Defined in: [firefox\_profile.ts:496](https://github.com/saadtazi/firefox-profile-js/blob/397ac534b95834251cbca52d6966e3a6729ab36c/src/firefox_profile.ts#L496)

If not explicitly set, default: true

#### Parameters

##### val

`boolean`

to make webdriver assume untrusted issuer.

#### Returns

`void`

***

### setNativeEventsEnabled()

> **setNativeEventsEnabled**(`val`): `void`

Defined in: [firefox\_profile.ts:514](https://github.com/saadtazi/firefox-profile-js/blob/397ac534b95834251cbca52d6966e3a6729ab36c/src/firefox_profile.ts#L514)

If not explicitly set, default: true

#### Parameters

##### val

`boolean`

true to enable native events.

#### Returns

`void`

***

### setPreference()

> **setPreference**(`key`, `value`): `void`

Defined in: [firefox\_profile.ts:384](https://github.com/saadtazi/firefox-profile-js/blob/397ac534b95834251cbca52d6966e3a6729ab36c/src/firefox_profile.ts#L384)

Set a user preference.

Any modification to the user preference can be persisted using this.updatePreferences()
If this.setPreference() is called before calling this.encoded(), then this.updatePreferences()
is automatically called.
For a comprehensive list of preference keys, see http://kb.mozillazine.org/About:config_entries

#### Parameters

##### key

`string`

the user preference key

##### value

`boolean` \| `string` \| `number`

the user preference value

#### Returns

`void`

#### See

http://kb.mozillazine.org/About:config_entries about:config

***

### setProxy()

> **setProxy**(`proxy`): `void`

Defined in: [firefox\_profile.ts:585](https://github.com/saadtazi/firefox-profile-js/blob/397ac534b95834251cbca52d6966e3a6729ab36c/src/firefox_profile.ts#L585)

Set network proxy settings.

The parameter `proxy` is a hash which structure depends on the value of mandatory `proxyType` key,
which takes one of the following string values:

* `direct` - direct connection (no proxy)
* `system` - use operating system proxy settings
* `pac` - use automatic proxy configuration set based on the value of `autoconfigUrl` key
* `manual` - manual proxy settings defined separately for different protocols using values from following keys:
`ftpProxy`, `httpProxy`, `sslProxy`, `socksProxy`

Examples:

* set automatic proxy:

     profile.setProxy({
         proxyType: 'pac',
         autoconfigUrl: 'http://myserver/proxy.pac'
     });

* set manual http proxy:

     profile.setProxy({
         proxyType: 'manual',
         httpProxy: '127.0.0.1:8080'
     });

* set manual http and https proxy:

     profile.setProxy({
         proxyType: 'manual',
         httpProxy: '127.0.0.1:8080',
         sslProxy: '127.0.0.1:8080'
     });

#### Parameters

##### proxy

[`ProxySettings`](../type-aliases/ProxySettings.md)

a proxy hash, mandatory key `proxyType`

#### Returns

`void`

***

### shouldDeleteOnExit()

> **shouldDeleteOnExit**(`bool`): `void`

Defined in: [firefox\_profile.ts:359](https://github.com/saadtazi/firefox-profile-js/blob/397ac534b95834251cbca52d6966e3a6729ab36c/src/firefox_profile.ts#L359)

Specify if the profile Directory should be deleted on process.exit()

Note: by default:
* if the constructor is called without param: the new profile directory is deleted
* if the constructor is called with param (path to profile dir): the dir is copied at init and the copy is deleted on exit

#### Parameters

##### bool

`boolean`

true if should delete on exit

#### Returns

`void`

***

### updatePreferences()

> **updatePreferences**(): `void`

Defined in: [firefox\_profile.ts:453](https://github.com/saadtazi/firefox-profile-js/blob/397ac534b95834251cbca52d6966e3a6729ab36c/src/firefox_profile.ts#L453)

Save user preferences to the user.js profile file.

updatePreferences() is automatically called when encoded() is called
(if needed = if setPreference() was called before calling encoded())

#### Returns

`void`

***

### willDeleteOnExit()

> **willDeleteOnExit**(): `boolean`

Defined in: [firefox\_profile.ts:368](https://github.com/saadtazi/firefox-profile-js/blob/397ac534b95834251cbca52d6966e3a6729ab36c/src/firefox_profile.ts#L368)

returns true if the profile directory will be deleted on process.exit()

#### Returns

`boolean`

true if (default)

***

### \_copyAsync()

> `static` **\_copyAsync**(`options`): `Promise`\<`FirefoxProfile`\>

Defined in: [firefox\_profile.ts:236](https://github.com/saadtazi/firefox-profile-js/blob/397ac534b95834251cbca52d6966e3a6729ab36c/src/firefox_profile.ts#L236)

#### Parameters

##### options

[`ConstructorOptions`](../interfaces/ConstructorOptions.md) \| `string`

#### Returns

`Promise`\<`FirefoxProfile`\>

***

### \_copyFromUserProfileAsync()

> `static` **\_copyFromUserProfileAsync**(`opts`): `Promise`\<`FirefoxProfile`\>

Defined in: [firefox\_profile.ts:272](https://github.com/saadtazi/firefox-profile-js/blob/397ac534b95834251cbca52d6966e3a6729ab36c/src/firefox_profile.ts#L272)

#### Parameters

##### opts

[`CopyFromUserProfileOptions`](../interfaces/CopyFromUserProfileOptions.md)

#### Returns

`Promise`\<`FirefoxProfile`\>

***

### copy()

#### Call Signature

> `static` **copy**(`options`, `cb`): `void`

Defined in: [firefox\_profile.ts:261](https://github.com/saadtazi/firefox-profile-js/blob/397ac534b95834251cbca52d6966e3a6729ab36c/src/firefox_profile.ts#L261)

creates a profile Profile from an existing firefox profile directory asynchronously

##### Parameters

###### options

[`ConstructorOptions`](../interfaces/ConstructorOptions.md) \| `string`

if it is an object, the following properties are available:
* profileDirectory - required - the profile to copy.
* destinationDirectory: where the profile will be stored. If not provided,
   a tmp directory will be used. WARNING: if the tmp directory will be deleted when the process exits.

###### cb

(`err`, `profile?`) => `void`

##### Returns

`void`

#### Call Signature

> `static` **copy**(`options?`): `Promise`\<`FirefoxProfile`\>

Defined in: [firefox\_profile.ts:262](https://github.com/saadtazi/firefox-profile-js/blob/397ac534b95834251cbca52d6966e3a6729ab36c/src/firefox_profile.ts#L262)

creates a profile Profile from an existing firefox profile directory asynchronously

##### Parameters

###### options?

[`ConstructorOptions`](../interfaces/ConstructorOptions.md) \| `string`

if it is an object, the following properties are available:
* profileDirectory - required - the profile to copy.
* destinationDirectory: where the profile will be stored. If not provided,
   a tmp directory will be used. WARNING: if the tmp directory will be deleted when the process exits.

##### Returns

`Promise`\<`FirefoxProfile`\>

***

### copyFromUserProfile()

#### Call Signature

> `static` **copyFromUserProfile**(`opts`, `cb`): `void`

Defined in: [firefox\_profile.ts:294](https://github.com/saadtazi/firefox-profile-js/blob/397ac534b95834251cbca52d6966e3a6729ab36c/src/firefox_profile.ts#L294)

copy a profile from the current user profile

##### Parameters

###### opts

[`CopyFromUserProfileOptions`](../interfaces/CopyFromUserProfileOptions.md)

an object with the following properties:
     - name: property is mandatory.
     - userProfilePath optional and passed to Finder constructor.
     - destinationDirectory optional

###### cb

(`err`, `profile?`) => `void`

##### Returns

`void`

#### Call Signature

> `static` **copyFromUserProfile**(`opts`): `Promise`\<`FirefoxProfile`\>

Defined in: [firefox\_profile.ts:295](https://github.com/saadtazi/firefox-profile-js/blob/397ac534b95834251cbca52d6966e3a6729ab36c/src/firefox_profile.ts#L295)

copy a profile from the current user profile

##### Parameters

###### opts

[`CopyFromUserProfileOptions`](../interfaces/CopyFromUserProfileOptions.md)

an object with the following properties:
     - name: property is mandatory.
     - userProfilePath optional and passed to Finder constructor.
     - destinationDirectory optional

##### Returns

`Promise`\<`FirefoxProfile`\>
