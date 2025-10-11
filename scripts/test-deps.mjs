#!/usr/bin/env node
import { spawn } from "node:child_process";

const checks = [
  {
    name: "pnpm audit",
    command: "pnpm",
    args: ["audit", "--prod"],
    cwd: process.cwd()
  },
  {
    name: "osv-scanner",
    command: "osv-scanner",
    args: ["--skip-git", "-r", process.cwd()],
    cwd: process.cwd(),
    optional: true
  },
  {
    name: "terraform init",
    command: "terraform",
    args: ["init", "-backend=false", "-input=false"],
    cwd: new URL("../infra/terraform", import.meta.url).pathname
  },
  {
    name: "terraform validate",
    command: "terraform",
    args: ["validate"],
    cwd: new URL("../infra/terraform", import.meta.url).pathname
  },
  {
    name: "go test (terratest scaffolding)",
    command: "go",
    args: ["test", "./..."],
    cwd: new URL("../infra/terraform/test", import.meta.url).pathname,
    optional: true
  }
];

async function runCheck({ name, command, args, cwd, optional }) {
  process.stdout.write(`\n[deps] Running ${name}...\n`);
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, {
      cwd,
      stdio: "inherit",
      shell: true
    });

    child.on("error", (error) => {
      if (optional) {
        process.stdout.write(`[deps] Skipping optional check ${name}: ${error.message}\n`);
        resolve();
        return;
      }

      reject(error);
    });

    child.on("exit", (code) => {
      if (code === 0) {
        resolve();
      } else if (optional) {
        process.stdout.write(`[deps] Optional check ${name} exited with code ${code}. Continuing.\n`);
        resolve();
      } else {
        reject(new Error(`${name} failed with exit code ${code}`));
      }
    });
  });
}

(async () => {
  for (const check of checks) {
    await runCheck(check);
  }
  process.stdout.write("\n[deps] Dependency verification completed.\n");
})().catch((error) => {
  process.stderr.write(`\n[deps] Verification failed: ${error.message}\n`);
  process.exit(1);
});
