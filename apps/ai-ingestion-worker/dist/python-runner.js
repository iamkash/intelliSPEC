import { spawn } from "node:child_process";
export async function invokePythonModule(module, payload, options) {
    return new Promise((resolve, reject) => {
        const child = spawn(options.pythonExecutable, ["-m", module, "--stdin"], {
            cwd: options.cwd,
            env: { ...process.env, ...options.env },
            stdio: ["pipe", "pipe", "pipe"]
        });
        let stdout = "";
        let stderr = "";
        child.stdout.on("data", (chunk) => {
            stdout += chunk.toString();
        });
        child.stderr.on("data", (chunk) => {
            stderr += chunk.toString();
        });
        child.on("error", (error) => {
            reject(error);
        });
        child.on("close", (code) => {
            if (code !== 0) {
                reject(new Error(`Python module ${module} exited with code ${code}: ${stderr}`));
                return;
            }
            try {
                const parsed = stdout.trim() ? JSON.parse(stdout) : {};
                resolve(parsed);
            }
            catch (error) {
                reject(new Error(`Failed to parse Python output: ${error.message}\nOutput: ${stdout}`));
            }
        });
        child.stdin.write(JSON.stringify(payload));
        child.stdin.end();
    });
}
