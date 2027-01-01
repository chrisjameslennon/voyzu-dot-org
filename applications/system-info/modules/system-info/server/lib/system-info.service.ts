import { resolveProjectRoot } from '@voyzu/runtime/project/root';
import "server-only";

import { execFile } from "node:child_process";
import { access, readFile, stat, statfs } from "node:fs/promises";
import os from "node:os";
import { join } from "node:path";
import { promisify } from "node:util";

import {databaseInformation} from '../db/system-info.repo';
import {formatBytes, formatDuration, percentage, formatEnvironmentVariables} from './system-info.formatter';
import type {InfoItem, InfoSection, SystemInformation, LockInformation, PackageManifest, LockContents, ProcessInformation} from '../../dto/system-info.dto.ts';
export type {InfoSection} from '../../dto/system-info.dto.ts';

const execFileAsync = promisify(execFile);
async function exists(path: string): Promise<boolean> {
  try {
    await access(path);
    return true;
  } catch {
    return false;
  }
}

async function readJson(path: string): Promise<PackageManifest | undefined> {
  try {
    return JSON.parse(await readFile(path, "utf8")) as PackageManifest;
  } catch {
    return undefined;
  }
}

function networkAddresses(): string {
  const addresses = Object.entries(os.networkInterfaces()).flatMap(([name, entries]) =>
    (entries ?? [])
      .filter(({ internal }) => !internal)
      .map(({ address, family }) => `${name}: ${address} (${family})`),
  );
  return addresses.length ? addresses.join("; ") : "None detected";
}

async function filesystemItems(path: string): Promise<InfoItem[]> {
  try {
    const filesystem = await statfs(path);
    const total = filesystem.bsize * filesystem.blocks;
    const free = filesystem.bsize * filesystem.bfree;
    const available = filesystem.bsize * filesystem.bavail;
    const used = total - free;
    return [
      { label: "Total storage", value: formatBytes(total) },
      { label: "Used storage", value: `${formatBytes(used)} (${percentage(used, total)})` },
      { label: "Available storage", value: formatBytes(available) },
    ];
  } catch {
    return [{ label: "Storage", value: "Filesystem information is unavailable" }];
  }
}

async function resolvedPackageVersion(
  packageName: string,
  roots: readonly string[],
): Promise<string> {
  for (const root of roots) {
    const manifest = await readJson(join(root, "node_modules", packageName, "package.json"));
    if (manifest?.version) return manifest.version;
  }
  return "Unavailable";
}

async function readLocks(webRoot: string): Promise<LockInformation[]> {
  const candidates = [
    { kind: "Development" as const, path: join(webRoot, ".next", "dev", "lock") },
    { kind: "Production" as const, path: join(webRoot, ".next", "lock") },
  ];
  const locks: LockInformation[] = [];
  for (const candidate of candidates) {
    if (!(await exists(candidate.path))) continue;
    const [metadata, rawContents] = await Promise.all([
      // Runtime-generated lock files must be inspected on the host, not bundled as assets.
      stat(/* turbopackIgnore: true */ candidate.path),
      readFile(/* turbopackIgnore: true */ candidate.path, "utf8").catch(() => ""),
    ]);
    const contents = rawContents.trim();
    let pid: number | undefined;
    try {
      const parsed = JSON.parse(contents) as LockContents;
      if (typeof parsed.pid === "number" && Number.isInteger(parsed.pid) && parsed.pid > 0) pid = parsed.pid;
    } catch {
      // Some Next.js versions use the lock's presence rather than JSON content.
    }
    locks.push({
      ...candidate,
      modifiedAt: metadata.mtime.toISOString(),
      size: metadata.size,
      contents: contents || "(empty lock file)",
      pid,
    });
  }
  return locks;
}

function processIsRunning(pid: number): boolean {
  try {
    process.kill(pid, 0);
    return true;
  } catch (error) {
    return (error as NodeJS.ErrnoException).code === "EPERM";
  }
}

async function windowsProcessItems(pid: number): Promise<InfoItem[]> {
  const command = [
    `$process = Get-Process -Id ${pid} -ErrorAction Stop`,
    "$data = [ordered]@{",
    "Name=$process.ProcessName; CPUSeconds=$process.CPU; WorkingSet=$process.WorkingSet64; PrivateMemory=$process.PrivateMemorySize64; VirtualMemory=$process.VirtualMemorySize64; Threads=$process.Threads.Count; Handles=$process.HandleCount; StartTime=$process.StartTime.ToUniversalTime().ToString('o'); Path=$process.Path",
    "}",
    "$data | ConvertTo-Json -Compress",
  ].join("; ");
  try {
    const { stdout } = await execFileAsync("powershell.exe", ["-NoProfile", "-NonInteractive", "-Command", command], {
      timeout: 3000,
      windowsHide: true,
    });
    const data = JSON.parse(stdout) as ProcessInformation;
    return [
      { label: "Lock process name", value: String(data.Name ?? "Unavailable") },
      { label: "Lock process CPU time", value: `${Number(data.CPUSeconds ?? 0).toFixed(2)} seconds` },
      { label: "Lock process working set", value: formatBytes(Number(data.WorkingSet)) },
      { label: "Lock process private memory", value: formatBytes(Number(data.PrivateMemory)) },
      { label: "Lock process virtual memory", value: formatBytes(Number(data.VirtualMemory)) },
      { label: "Lock process threads", value: String(data.Threads ?? "Unavailable") },
      { label: "Lock process handles", value: String(data.Handles ?? "Unavailable") },
      { label: "Lock process started", value: String(data.StartTime ?? "Unavailable") },
      { label: "Lock process executable", value: String(data.Path ?? "Unavailable"), mono: true },
    ];
  } catch {
    return [];
  }
}

async function unixProcessItems(pid: number): Promise<InfoItem[]> {
  try {
    const { stdout } = await execFileAsync(
      "ps",
      ["-p", String(pid), "-o", "pid=", "-o", "ppid=", "-o", "user=", "-o", "%cpu=", "-o", "%mem=", "-o", "rss=", "-o", "vsz=", "-o", "etime=", "-o", "stat=", "-o", "command="],
      { timeout: 3000 },
    );
    const match = stdout.trim().match(/^(\d+)\s+(\d+)\s+(\S+)\s+(\S+)\s+(\S+)\s+(\d+)\s+(\d+)\s+(\S+)\s+(\S+)\s+([\s\S]+)$/);
    if (!match) return [];
    return [
      { label: "Lock process parent PID", value: match[2], mono: true },
      { label: "Lock process user", value: match[3] },
      { label: "Lock process CPU", value: `${match[4]}%` },
      { label: "Lock process memory", value: `${match[5]}%` },
      { label: "Lock process resident memory", value: formatBytes(Number(match[6]) * 1024) },
      { label: "Lock process virtual memory", value: formatBytes(Number(match[7]) * 1024) },
      { label: "Lock process elapsed time", value: match[8] },
      { label: "Lock process state", value: match[9], mono: true },
      
    ];
  } catch {
    return [];
  }
}

async function lockProcessItems(lock: LockInformation | undefined): Promise<InfoItem[]> {
  if (!lock?.pid) return [];
  const running = processIsRunning(lock.pid);
  const base: InfoItem[] = [
    { label: "Lock process PID", value: String(lock.pid), mono: true },
    { label: "Lock process running", value: running ? "Yes" : "No" },
  ];
  if (!running || lock.pid === process.pid) return base;
  const details = process.platform === "win32"
    ? await windowsProcessItems(lock.pid)
    : await unixProcessItems(lock.pid);
  return [...base, ...details];
}

export async function getSystemInformation(): Promise<SystemInformation> {
  const projectRoot = resolveProjectRoot();
  const hostDirectory = join(projectRoot, 'host');
  const [projectManifest, locks] = await Promise.all([readJson(join(projectRoot, 'package.json')), readLocks(hostDirectory)]);
  const [nextVersion, reactVersion] = await Promise.all(['next', 'react'].map(name => resolvedPackageVersion(name, [projectRoot])));
  const activeLock = locks.sort((left, right) => right.modifiedAt.localeCompare(left.modifiedAt))[0];
  const memory = process.memoryUsage();
  const cpu = process.cpuUsage();
  const resource = process.resourceUsage();
  const cpuSeconds = (cpu.user + cpu.system) / 1_000_000;
  const cpuAverage = process.uptime() > 0 ? cpuSeconds / process.uptime() * 100 : 0;
  const currentUser = os.userInfo();
  const cpus = os.cpus();
  const database = await databaseInformation();
  const storageItems = await filesystemItems(projectRoot);
  const totalMemory = os.totalmem();
  const usedMemory = totalMemory - os.freemem();

  const lockItems = locks.length
    ? locks.flatMap((lock) => [
        { label: `${lock.kind} lock`, value: lock.path, mono: true },
        { label: `${lock.kind} lock modified`, value: lock.modifiedAt },
        { label: `${lock.kind} lock contents`, value: lock.contents, mono: true },
      ])
    : [{ label: "Next.js lock", value: "No development or production lock file found" }];

  return {
    generatedAt: new Date().toISOString(),
    frameworkVersion: projectManifest?.version ?? 'Unavailable',
    databaseName: database.items.find((item) => item.label === "Database name")?.value ?? "Unavailable",
    sections: [
      {
        title: "Install",
        items: [
          { label: 'Voyzu Applications version', value: projectManifest?.version ?? 'Unavailable' },
          { label: 'Node.js version', value: process.version },
          { label: 'Next.js version', value: nextVersion },
          { label: 'React version', value: reactVersion },
          { label: 'Project root', value: projectRoot, mono: true },
          { label: 'Host directory', value: hostDirectory, mono: true },
          { label: 'Runtime configuration', value: join(projectRoot, 'voyzu.project.json'), mono: true },
          { label: 'Applications directory', value: join(projectRoot, 'applications'), mono: true },
          { label: 'Generated composition', value: join(projectRoot, '.generated'), mono: true },
          { label: 'Current working directory', value: process.cwd(), mono: true },
        ],
      },
      {
        title: "Environment variables",
        note: "Only variables prefixed with VOYZU or VERCEL and selected other variables are shown. Voyzu and Vercel values are redacted.",
        items: formatEnvironmentVariables(process.env),
      },
      {
        title: "Process",
        items: [
          ...lockItems,
          ...(await lockProcessItems(activeLock)),
          { label: "Web server (SSR) PID / parent PID", value: `${process.pid} / ${process.ppid}`, mono: true },
          { label: "Web server (SSR) executable", value: process.execPath, mono: true },
          
          { label: "Web server (SSR) started", value: new Date(Date.now() - process.uptime() * 1000).toISOString() },
          { label: "Web server (SSR) uptime", value: formatDuration(process.uptime()) },
          { label: "Web server (SSR) CPU time", value: `${cpuSeconds.toFixed(2)} seconds` },
          { label: "Web server (SSR) average CPU", value: `${cpuAverage.toFixed(2)}% of one logical CPU` },
          { label: "Resident memory (RSS)", value: formatBytes(memory.rss) },
          { label: "Heap used / total", value: `${formatBytes(memory.heapUsed)} / ${formatBytes(memory.heapTotal)}` },
          { label: "External / array buffers", value: `${formatBytes(memory.external)} / ${formatBytes(memory.arrayBuffers)}` },
          { label: "Maximum RSS", value: formatBytes(resource.maxRSS * 1024) },
          { label: "Filesystem reads / writes", value: `${resource.fsRead} / ${resource.fsWrite}` },
          { label: "Active resource types", value: [...new Set(process.getActiveResourcesInfo())].sort().join(", ") || "None" },
        ],
      },
      database,
      {
        title: "O/S",
        items: [
          { label: "Hostname", value: os.hostname() },
          { label: "Operating system", value: `${os.type()} ${os.release()}` },
          { label: "Platform", value: process.platform, mono: true },
          { label: "Architecture", value: `${os.arch()} / ${os.machine()}`, mono: true },
          { label: "O/S version", value: os.version() },
          { label: "System uptime", value: formatDuration(os.uptime()) },
          { label: "CPU", value: cpus[0]?.model ?? "Unavailable" },
          { label: "Logical CPUs", value: String(os.availableParallelism()) },
          {
            label: "Load average (1 / 5 / 15 min)",
            value: process.platform === "win32"
              ? "Unavailable on Windows"
              : os.loadavg().map((value) => value.toFixed(2)).join(" / "),
          },
          { label: "Total memory (RAM)", value: formatBytes(totalMemory) },
          { label: "Used memory (RAM)", value: `${formatBytes(usedMemory)} (${percentage(usedMemory, totalMemory)})` },
          ...storageItems,
          { label: "Temporary directory", value: os.tmpdir(), mono: true },
          { label: "Runtime user", value: `${currentUser.username} (${currentUser.homedir})`, mono: true },
          { label: "Network addresses", value: networkAddresses(), mono: true },
        ],
      },
    ],
  };
}

/** Read the current host configuration on each page request. */
export async function getConfigurationJson(): Promise<string> {
  const source = await readFile(join(resolveProjectRoot(), 'voyzu.project.json'), 'utf8');
  return JSON.stringify(JSON.parse(source), null, 2);
}
