import { execSync } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import { start as startGeckodriver } from "geckodriver";
import { Builder, By } from "selenium-webdriver";
import firefox from "selenium-webdriver/firefox.js";
import { describe, it } from "vitest";
import FirefoxProfile from "../lib/firefox_profile.js";

function findFirefox(): string | null {
  const custom = process.env.FIREFOX_BIN;
  if (custom && fs.existsSync(custom)) {
    return custom;
  }

  const candidates = [
    "/Applications/Firefox.app/Contents/MacOS/firefox",
    "/Applications/Firefox Developer Edition.app/Contents/MacOS/firefox",
    "/Applications/Firefox Nightly.app/Contents/MacOS/firefox",
    "C:\\Program Files\\Mozilla Firefox\\firefox.exe",
    "C:\\Program Files (x86)\\Mozilla Firefox\\firefox.exe",
    "/usr/bin/firefox",
    "/usr/local/bin/firefox",
    "/snap/bin/firefox",
  ];

  for (const c of candidates) {
    if (fs.existsSync(c)) {
      return c;
    }
  }

  try {
    const cmd =
      process.platform === "win32" ? "where firefox" : "which firefox";
    const res = execSync(cmd, { stdio: "pipe" }).toString().trim();
    if (res && fs.existsSync(res)) {
      return res;
    }
  } catch {
    // ignore
  }

  return null;
}

const firefoxPath = findFirefox();
const canRunE2E = Boolean(firefoxPath);

describe("Firefox Profile E2E", () => {
  it(
    "should start headless Firefox with encoded base64 zip profile via moz:firefoxOptions",
    { skip: !canRunE2E, timeout: 45000 },
    async () => {
      // Start local test server
      const server = http.createServer((req, res) => {
        res.writeHead(200, { "Content-Type": "text/html" });
        res.end(
          '<html><body><h1 id="test-header">Hello from E2E Zip Profile</h1></body></html>',
        );
      });

      await new Promise<void>((resolve) =>
        server.listen(0, "127.0.0.1", resolve),
      );
      const address = server.address() as import("net").AddressInfo;
      const testUrl = `http://127.0.0.1:${address.port}`;

      let driverProcess;
      try {
        console.log("[E2E] Starting geckodriver...");
        driverProcess = await startGeckodriver({ port: 4444 });
        console.log("[E2E] Geckodriver started, PID:", driverProcess.pid);
        await new Promise((resolve) => setTimeout(resolve, 1500));
      } catch (err) {
        console.error("[E2E] Failed to start geckodriver:", err);
        server.close();
        throw err;
      }

      let fp;
      let zippedProfile;
      try {
        console.log("[E2E] Creating FirefoxProfile and encoding...");
        fp = new FirefoxProfile();
        fp.setPreference("browser.startup.homepage", testUrl);
        fp.setPreference("browser.startup.page", 1);

        zippedProfile = await fp.encoded();
        console.log("[E2E] Profile encoded successfully");
      } catch (err) {
        console.error("[E2E] Failed preparing profile:", err);
        driverProcess.kill();
        server.close();
        throw err;
      }

      let driver;
      try {
        const options = new firefox.Options();
        options.addArguments("-headless");
        // Pass base64 encoded zip profile via moz:firefoxOptions
        options.set("moz:firefoxOptions", {
          args: ["-headless"],
          profile: zippedProfile,
        });
        if (firefoxPath) {
          options.setBinary(firefoxPath);
        }

        console.log("[E2E] Building Selenium WebDriver...");
        driver = await new Builder()
          .forBrowser("firefox")
          .usingServer("http://127.0.0.1:4444")
          .setFirefoxOptions(options)
          .build();
        console.log("[E2E] Selenium WebDriver built successfully");
      } catch (err) {
        console.error("[E2E] Failed building Selenium WebDriver:", err);
        driverProcess.kill();
        server.close();
        if (fp) {
          await new Promise<void>((resolve) => fp.deleteDir(resolve));
        }
        throw err;
      }

      try {
        console.log("[E2E] Finding test header element...");
        const header = await driver.findElement(By.css("#test-header"));
        const text = await header.getText();
        console.log("[E2E] Header text:", text);
        if (text !== "Hello from E2E Zip Profile") {
          throw new Error(
            `Expected header text to be "Hello from E2E Zip Profile", got "${text}"`,
          );
        }
      } finally {
        console.log("[E2E] Cleaning up driver, server, and profile...");
        if (driver) {
          await driver.quit().catch(() => {});
        }
        if (driverProcess) {
          driverProcess.kill();
        }
        server.close();
        if (fp) {
          await new Promise<void>((resolve) => fp.deleteDir(resolve));
        }
      }
    },
  );
});
