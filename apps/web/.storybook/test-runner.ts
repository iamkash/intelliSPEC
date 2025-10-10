import fs from "fs";
import path from "path";

import type { TestRunnerConfig } from "@storybook/test-runner";
import pixelmatch from "pixelmatch";
import { PNG } from "pngjs";

const snapshotsRoot = path.resolve(__dirname, "../__visual__");
const baselineDir = path.join(snapshotsRoot, "baseline");
const diffDir = path.join(snapshotsRoot, "diff");

const shouldUpdateSnapshots =
  process.argv.includes("--updateSnapshot") ||
  process.env.STORYBOOK_TEST_RUNNER_UPDATE_SNAPSHOTS === "true" ||
  process.env.UPDATE_STORYBOOK_VISUAL === "true";

const ensureDir = (dir: string) => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
};

const sanitizeFileName = (id: string) =>
  id.replace(/[^a-z0-9-_]/gi, "_").toLowerCase();

const config: TestRunnerConfig = {
  async preVisit(page) {
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.addInitScript(() => {
      const globalScope = window as typeof window & {
        __test?: Record<string, () => Promise<void> | void>;
      };
      if (!globalScope.__test) {
        globalScope.__test = {};
      }
      if (!globalScope.__test["smoke-test"]) {
        globalScope.__test["smoke-test"] = () => {};
      }
    });
    await page.evaluate(() => {
      const globalScope = window as typeof window & {
        __test?: Record<string, () => Promise<void> | void>;
      };
      if (!globalScope.__test) {
        globalScope.__test = {};
      }
      if (!globalScope.__test["smoke-test"]) {
        globalScope.__test["smoke-test"] = () => {};
      }
    });
  },
  async postVisit(page, context) {
    await page.waitForTimeout(50);

    const screenshot = await page.screenshot({
      animations: "disabled",
      fullPage: false,
    });

    ensureDir(baselineDir);

    const fileName = `${sanitizeFileName(context.id)}.png`;
    const baselinePath = path.join(baselineDir, fileName);

    if (shouldUpdateSnapshots || !fs.existsSync(baselinePath)) {
      fs.writeFileSync(baselinePath, screenshot);
      return;
    }

    const baselineImage = PNG.sync.read(fs.readFileSync(baselinePath));
    const currentImage = PNG.sync.read(screenshot);

    if (
      baselineImage.width !== currentImage.width ||
      baselineImage.height !== currentImage.height
    ) {
      ensureDir(diffDir);
      fs.writeFileSync(
        path.join(diffDir, fileName.replace(".png", ".new.png")),
        PNG.sync.write(currentImage)
      );
      throw new Error(
        `Visual snapshot size changed for ${context.id} (baseline ${baselineImage.width}x${baselineImage.height}, current ${currentImage.width}x${currentImage.height}). Rerun with --updateSnapshot to accept.`
      );
    }

    const diff = new PNG({
      width: baselineImage.width,
      height: baselineImage.height,
    });

    const mismatch = pixelmatch(
      baselineImage.data,
      currentImage.data,
      diff.data,
      baselineImage.width,
      baselineImage.height,
      { threshold: 0.1 }
    );

    if (mismatch > baselineImage.width * baselineImage.height * 0.01) {
      ensureDir(diffDir);
      fs.writeFileSync(
        path.join(diffDir, fileName.replace(".png", ".diff.png")),
        PNG.sync.write(diff)
      );
      fs.writeFileSync(
        path.join(diffDir, fileName.replace(".png", ".new.png")),
        PNG.sync.write(currentImage)
      );
      throw new Error(
        `Visual regression detected for ${context.id}. See ${path.relative(
          process.cwd(),
          diffDir
        )} for diff artifacts. Rerun with --updateSnapshot to accept changes.`
      );
    } else {
      const diffPath = path.join(diffDir, fileName.replace(".png", ".diff.png"));
      const newPath = path.join(diffDir, fileName.replace(".png", ".new.png"));
      if (fs.existsSync(diffPath)) {
        fs.rmSync(diffPath, { force: true });
      }
      if (fs.existsSync(newPath)) {
        fs.rmSync(newPath, { force: true });
      }
    }
  },
};

export default config;
