const { spawn } = require("child_process");

const cli = require.resolve("expo/bin/cli");
const args = process.argv.slice(2);
const startArgs = args.includes("--clear") ? args : ["--clear", ...args];

const child = spawn(
  process.execPath,
  [cli, "start", ...startArgs],
  {
    stdio: "inherit",
    env: {
      ...process.env,
      EXPO_NO_DEPENDENCY_VALIDATION:
        process.env.EXPO_NO_DEPENDENCY_VALIDATION || "1",
    },
  }
);

child.on("exit", (code, signal) => {
  if (signal) {
    process.kill(process.pid, signal);
    return;
  }

  process.exit(code ?? 0);
});
