// A script to start a release of the addon.
// It updates the version in the config.json and package.json files, commits
// and pushes the change. CI then builds and pushes the images and, once their
// signature verifies, creates the signed tag and the GitHub release.

import { readFileSync, writeFileSync } from "fs";
import { execSync } from "child_process";
import { resolve } from "path";

const VERSION = process.argv[2];
const prefix = "hassio-1password-addon";

if (!VERSION) {
  console.error("Usage: node tag-release.js <version>");
  console.error("Example: node tag-release.js 0.3.0");
  process.exit(1);
}

// Validate version format (semver)
if (!/^\d+\.\d+\.\d+$/.test(VERSION)) {
  console.error(
    `Invalid version format: ${VERSION}. Expected semver format (e.g., 0.3.0)`,
  );
  process.exit(1);
}

const tag = `${prefix}/${VERSION}`;

try {
  // Update config.json
  const configPath = resolve("./config.json");
  const config = JSON.parse(readFileSync(configPath, "utf-8"));
  config.version = VERSION;
  writeFileSync(configPath, JSON.stringify(config, null, 2) + "\n");
  console.log(`Updated config.json to version ${VERSION}`);

  // Update package.json
  const packagePath = resolve("./web/package.json");
  const packageJson = JSON.parse(readFileSync(packagePath, "utf-8"));
  packageJson.version = VERSION;
  writeFileSync(packagePath, JSON.stringify(packageJson, null, 2) + "\n");
  console.log(`Updated web/package.json to version ${VERSION}`);

  // Stage changes
  execSync(`git add config.json web/package.json`);
  console.log("Staged changes");

  // Commit changes
  execSync(`git commit -m "Release ${tag}"`);
  console.log(`Committed release ${tag}`);

  // Push changes; CI creates the tag after a successful build
  execSync(`git push`);
  console.log("Pushed changes to remote repository");

  console.log(
    `\n✅ Release ${tag} pushed. CI tags and releases it after a successful build.`,
  );
} catch (error) {
  console.error(`❌ Error: ${error.message}`);
  process.exit(1);
}
