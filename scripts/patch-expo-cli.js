const fs = require("fs");
const path = require("path");

const cliPath = path.join(__dirname, "..", "node_modules", "expo", "bin", "cli");
const marker = "process.env.EXPO_NO_DEPENDENCY_VALIDATION";
const patch = `process.env.EXPO_NO_DEPENDENCY_VALIDATION =
  process.env.EXPO_NO_DEPENDENCY_VALIDATION || '1';

`;

if (!fs.existsSync(cliPath)) {
  console.warn("[patch-expo-cli] Expo CLI launcher was not found; skipping patch.");
  process.exit(0);
}

const source = fs.readFileSync(cliPath, "utf8");

if (source.includes(marker)) {
  process.exit(0);
}

const shebang = "#!/usr/bin/env node\n\n";

if (source.startsWith(shebang)) {
  fs.writeFileSync(cliPath, source.replace(shebang, shebang + patch));
} else {
  fs.writeFileSync(cliPath, patch + source);
}

console.log("[patch-expo-cli] Patched Expo CLI dependency validation crash guard.");
