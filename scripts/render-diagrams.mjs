import { spawn } from "node:child_process";
import {
  access,
  copyFile,
  mkdir,
  readdir,
  readFile,
  rm,
  unlink,
} from "node:fs/promises";
import {
  basename,
  dirname,
  extname,
  isAbsolute,
  join,
  relative,
  resolve,
  sep,
} from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const diagramsRoot = join(projectRoot, "docs", "diagrams");
const outputDirectory = join(diagramsRoot, "rendered");
const cliPath = join(
  projectRoot,
  "node_modules",
  "@mermaid-js",
  "mermaid-cli",
  "src",
  "cli.js",
);
const mermaidConfigPath = join(diagramsRoot, "mermaid.config.json");

function isWithinDirectory(directory, candidate) {
  const pathFromDirectory = relative(directory, candidate);
  return (
    pathFromDirectory === "" ||
    (pathFromDirectory !== ".." &&
      !pathFromDirectory.startsWith(`..${sep}`) &&
      !isAbsolute(pathFromDirectory))
  );
}

async function findDiagramFiles(directory) {
  const matches = [];
  const entries = await readdir(directory, { withFileTypes: true });

  for (const entry of entries) {
    const fullPath = join(directory, entry.name);
    if (isWithinDirectory(outputDirectory, fullPath)) {
      continue;
    }

    if (entry.isDirectory()) {
      matches.push(...(await findDiagramFiles(fullPath)));
    } else if (entry.isFile() && extname(entry.name).toLowerCase() === ".mmd") {
      matches.push(fullPath);
    }
  }

  return matches;
}

function runMmdc(inputPath, outputPath, extraArgs = []) {
  return new Promise((resolveResult) => {
    const child = spawn(
      process.execPath,
      [
        cliPath,
        "--input",
        inputPath,
        "--output",
        outputPath,
        "--configFile",
        mermaidConfigPath,
        "--backgroundColor",
        "white",
        "--no-font-embed",
        ...extraArgs,
      ],
      { cwd: projectRoot, windowsHide: true },
    );
    let stdout = "";
    let stderr = "";
    let settled = false;

    const finish = (result) => {
      if (!settled) {
        settled = true;
        resolveResult({ ...result, stdout, stderr });
      }
    };

    child.stdout?.setEncoding("utf8");
    child.stderr?.setEncoding("utf8");
    child.stdout?.on("data", (chunk) => {
      stdout += chunk;
    });
    child.stderr?.on("data", (chunk) => {
      stderr += chunk;
    });
    child.on("error", (error) => finish({ error }));
    child.on("close", (code, signal) => finish({ code, signal }));
  });
}

async function renderDiagram(inputPath, outputPath) {
  const temporaryPath = join(
    outputDirectory,
    `.${basename(outputPath, ".svg")}.${process.pid}.tmp.svg`,
  );

  await rm(temporaryPath, { force: true });
  try {
    const result = await runMmdc(inputPath, temporaryPath);
    if (result.error) {
      throw result.error;
    }
    if (result.code !== 0) {
      const details =
        result.stderr.trim() || result.stdout.trim() || `exit code ${result.code}`;
      throw new Error(
        result.signal ? `${details} (signal ${result.signal})` : details,
      );
    }

    const svg = await readFile(temporaryPath, "utf8");
    if (!/<svg(?:\s|>)/i.test(svg)) {
      throw new Error("Renderer output does not contain an SVG element");
    }

    await copyFile(temporaryPath, outputPath);

    if (basename(inputPath).startsWith("erd-")) {
      const pngPath = join(
        outputDirectory,
        `${basename(outputPath, ".svg")}.png`,
      );
      await rm(pngPath, { force: true });
      const pngResult = await runMmdc(inputPath, pngPath, [
        "--scale",
        "3",
      ]);
      if (pngResult.error) {
        throw pngResult.error;
      }
      if (pngResult.code !== 0) {
        const details =
          pngResult.stderr.trim() ||
          pngResult.stdout.trim() ||
          `exit code ${pngResult.code}`;
        throw new Error(
          pngResult.signal
            ? `${details} (signal ${pngResult.signal})`
            : details,
        );
      }
    }
  } finally {
    await unlink(temporaryPath).catch((error) => {
      if (error.code !== "ENOENT") {
        throw error;
      }
    });
  }
}

async function main() {
  const diagramFiles = (await findDiagramFiles(diagramsRoot)).sort();
  if (diagramFiles.length === 0) {
    throw new Error(`No .mmd files found under ${relative(projectRoot, diagramsRoot)}`);
  }
  try {
    await access(cliPath);
  } catch (error) {
    if (error.code === "ENOENT") {
      throw new Error(
        "Mermaid CLI is missing. Run npm install before rendering diagrams.",
      );
    }
    throw error;
  }
  await mkdir(outputDirectory, { recursive: true });

  const outputOwners = new Map();
  for (const inputPath of diagramFiles) {
    const outputPath = join(
      outputDirectory,
      `${basename(inputPath, extname(inputPath))}.svg`,
    );
    const owners = outputOwners.get(outputPath) ?? [];
    owners.push(inputPath);
    outputOwners.set(outputPath, owners);
  }

  const collisions = new Set(
    [...outputOwners.values()]
      .filter((owners) => owners.length > 1)
      .flat(),
  );
  const successful = [];
  const failed = [];

  for (const [index, inputPath] of diagramFiles.entries()) {
    const outputPath = join(
      outputDirectory,
      `${basename(inputPath, extname(inputPath))}.svg`,
    );
    const relativeInput = relative(projectRoot, inputPath);
    console.log(`[${index + 1}/${diagramFiles.length}] Rendering ${relativeInput}`);

    try {
      if (collisions.has(inputPath)) {
        throw new Error(
          `Output filename collision: ${basename(outputPath)} would be shared`,
        );
      }

      await renderDiagram(inputPath, outputPath);
      successful.push(outputPath);
      console.log(`  OK: ${relative(projectRoot, outputPath)}`);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      failed.push({ inputPath, message });
      console.error(`  FAILED: ${relativeInput}`);
      console.error(`  ${message}`);
    }
  }

  console.log("");
  console.log(
    `Summary: ${successful.length} succeeded; ${failed.length} failed; output: ${relative(projectRoot, outputDirectory)}`,
  );
  if (failed.length > 0) {
    console.error("Failed diagrams:");
    for (const failure of failed) {
      console.error(`  ${relative(projectRoot, failure.inputPath)}: ${failure.message}`);
    }
    process.exitCode = 1;
  }
}

main().catch((error) => {
  console.error(`Diagram rendering could not start: ${error.message}`);
  process.exitCode = 1;
});
