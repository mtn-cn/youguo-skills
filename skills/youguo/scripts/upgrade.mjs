// Also runs from an independently installed Skill when the old npm CLI has no upgrade command.
// Keep this file self-contained. No project imports, postinstall scripts or platform credentials.
import { execFile } from "node:child_process";
import { createHash, randomUUID } from "node:crypto";
import {
  cp,
  lstat,
  mkdir,
  mkdtemp,
  readFile,
  readdir,
  realpath,
  rename,
  rm,
  writeFile,
} from "node:fs/promises";
import { homedir, tmpdir } from "node:os";
import { delimiter, dirname, isAbsolute, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";

const exec = promisify(execFile);
const registry = "--registry=https://registry.npmjs.org/";
const win = process.platform === "win32";
const entry = "bin/youguo.mjs";
const bundled = "skills/youguo";
const day = 86400000;
const json = async (path) => JSON.parse(await readFile(path, "utf8"));
async function stat(path) {
  return lstat(path).catch((e) => {
    if (e.code !== "ENOENT") throw e;
    return null;
  });
}
async function save(path, value) {
  const temp = path + "." + randomUUID();
  await writeFile(temp, JSON.stringify(value, null, 2) + "\n", {
    flag: "wx",
    mode: 0o600,
  });
  await rename(temp, path);
}

export async function skillDigest(root) {
  const hash = createHash("sha256");
  async function add(dir) {
    for (const name of (await readdir(join(root, dir))).sort()) {
      const rel = dir ? dir + "/" + name : name;
      const path = join(root, rel);
      const st = await lstat(path);
      if (st.isDirectory()) await add(rel);
      else if (st.isFile()) {
        const data = (await readFile(path, "utf8")).replaceAll("\r\n", "\n");
        hash.update(rel + "\0" + Buffer.byteLength(data) + "\0" + data);
      } else throw Error("SKILL_LINK");
    }
  }
  await add("");
  return hash.digest("hex");
}

export function stable(version) {
  if (
    typeof version !== "string" ||
    !/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.test(version)
  )
    throw Error("VERSION");
  const parts = version.split(".").map(Number);
  if (!parts.every(Number.isSafeInteger)) throw Error("VERSION");
  return parts;
}
function compare(a, b) {
  const x = stable(a),
    y = stable(b);
  return x[0] - y[0] || x[1] - y[1] || x[2] - y[2];
}

// Fingerprints of the last released skills before pack:public included a manifest digest.
const previousSkills = {
  "0.4.0": "1424ab88504eebfe9477031724d9e79af92b758a578caf58fb243b7f58cfcab0",
  "0.4.1": "91724d4942168c721fb964221de82b36af9623d9290da79c54e4a478e112aa5c",
  "0.4.2": "8d3a4b3215d343b15a4743a15d6d5610fc2c87cb7ccf80473a92375ecf48cc21",
  "0.5.0": "b58a522cebf36e9dc09c11b66609da1834be1c7006a4f26a2587ff0fb3cff0bf",
  "0.5.1": "c0790b4531b2941102eeb68aedaef21e39b0af8c5eccbd8fc65861ab4ceb54ad",
};

function childEnv() {
  const env = {};
  for (const name of [
    "HOME",
    "USERPROFILE",
    "APPDATA",
    "LOCALAPPDATA",
    "SystemRoot",
    "ComSpec",
    "PATHEXT",
    "TMP",
    "TEMP",
    "TMPDIR",
    "LANG",
    "HTTPS_PROXY",
    "HTTP_PROXY",
    "NO_PROXY",
    "NODE_EXTRA_CA_CERTS",
    "NPM_CONFIG_PREFIX",
    "NPM_CONFIG_CACHE",
  ]) {
    const value = process.env[name] ?? process.env[name.toLowerCase()];
    if (value) env[name] = value;
  }
  env.PATH = (process.env.PATH || "")
    .split(delimiter)
    .filter(
      (p) =>
        isAbsolute(p) &&
        !/(?:^|[\\/])node_modules[\\/]\.bin(?:[\\/]|$)/i.test(p)
    )
    .join(delimiter);
  return env;
}
async function find(env, name) {
  for (const dir of env.PATH.split(delimiter)) {
    const path = join(dir, win ? name + ".cmd" : name);
    if (dir && (await stat(path))) return path;
  }
}
async function run(file, args, cwd, env, timeout = 15000) {
  const { stdout } = await exec(file, args, {
    cwd,
    env,
    timeout,
    windowsHide: true,
    maxBuffer: 1024 * 1024,
  });
  return stdout.trim();
}
async function npm(args, cwd, env, timeout) {
  const path = await find(env, "npm");
  if (!path) throw Error("NPM_NOT_FOUND");
  if (win)
    return run(
      process.execPath,
      [join(dirname(path), "node_modules/npm/bin/npm-cli.js"), ...args],
      cwd,
      env,
      timeout
    );
  return run(path, args, cwd, env, timeout);
}

async function npmRoot(cwd, env, installed, invoke) {
  const global = await invoke(["root", "-g"], cwd, env, 8000);
  if (!isAbsolute(global)) return;
  const target = join(await realpath(global), "youguo");
  if (!(await stat(target))?.isDirectory()) return;
  if (installed && (await realpath(installed)) !== target) return;
  const path = await find(env, "youguo");
  if (!path) return;
  if (win) {
    if (
      (await realpath(dirname(path))) !== dirname(dirname(target)) ||
      !/node_modules[\\/]youguo[\\/]bin[\\/]youguo\.mjs/i.test(
        await readFile(path, "utf8")
      )
    )
      return;
  } else if ((await realpath(path)) !== join(target, entry)) return;
  const pkg = await json(join(target, "package.json"));
  if (
    pkg.name !== "youguo" ||
    pkg.private ||
    pkg.bin?.youguo?.replace(/^\.\//, "") !== entry
  )
    return;
  stable(pkg.version);
  return { target, pkg };
}

export async function pending(home) {
  const dir = join(home, "delivery");
  const status = await stat(dir);
  if (!status) return false;
  if (!status.isDirectory()) return true;
  for (const name of await readdir(dir)) {
    if (name.endsWith(".lock") || name.endsWith(".lock.recover")) return true;
    if (!name.endsWith(".json")) continue;
    const path = join(dir, name);
    if (!(await stat(path))?.isFile()) return true;
    const state = await json(path).catch(() => null);
    if (!["received", "rejected"].includes(state?.stage)) return true;
  }
  return false;
}

// The staging prefix sits on the same filesystem. Keep npm's global bin links and host
// skill links pointing at the same path, and restore the whole previous tree on failure.
export async function replaceTree(target, incoming, backup, verify) {
  await rename(target, backup);
  try {
    await rename(incoming, target);
    await verify();
  } catch (error) {
    try {
      if (await stat(target)) await rename(target, incoming);
      await rename(backup, target);
    } catch {
      throw Object.assign(Error("ROLLBACK"), { backup });
    }
    throw error;
  }
}

async function validate(target, version, env, cwd) {
  const pkg = await json(join(target, "package.json"));
  if (
    pkg.name !== "youguo" ||
    pkg.version !== version ||
    pkg.private ||
    pkg.bin?.youguo?.replace(/^\.\//, "") !== entry ||
    (await realpath(join(target, entry))) !== join(target, entry) ||
    !pkg.youguoSkillDigest ||
    (await skillDigest(join(target, bundled))) !== pkg.youguoSkillDigest
  )
    throw Error("INVALID_PACKAGE");
  const cli = async (...args) =>
    JSON.parse(
      await run(process.execPath, [join(target, entry), ...args], cwd, env)
    );
  if ((await cli("--version")).version !== version) throw Error("VERSION");
  const help = await cli("--help");
  if (!help.options?.upgrade?.includes("auto") || !help.options?.clone)
    throw Error("COMMANDS");
  await cli("skill", "--host", "codex");
  return pkg;
}

// skills.sh global copies are managed separately. Only a pristine, tracked copy
// from the official repository may be refreshed. Fetch it in an isolated home
// and require byte-equivalence with the skill in the verified npm distribution.
export async function syncSkill({
  target,
  digest,
  previous,
  env,
  cwd,
  home,
  invoke = npm,
}) {
  const root = join(home, ".agents");
  const dest = join(root, bundled);
  const linkTargets = [
    dest,
    join(process.env.CLAUDE_CONFIG_DIR || join(home, ".claude"), bundled),
    join(
      process.env.XDG_CONFIG_HOME || join(home, ".config"),
      "opencode",
      bundled
    ),
    join(home, ".local/share", bundled),
  ];
  const links = [];
  for (const path of linkTargets) {
    if (
      (await stat(path))?.isSymbolicLink() &&
      (await realpath(path).catch(() => null)) === join(target, bundled)
    )
      links.push(path);
  }
  if (!(await stat(dest))?.isDirectory())
    return links.length ? "linked" : "unmanaged";
  const stateDir = process.env.XDG_STATE_HOME;
  const lock = join(
    stateDir && isAbsolute(stateDir) ? join(stateDir, "skills") : root,
    ".skill-lock.json"
  );
  if (!(await stat(lock))?.isFile()) return "unmanaged";
  const before = await readFile(lock, "utf8");
  const tracked = JSON.parse(before);
  const item = tracked.skills?.youguo;
  const repo = "mtn-cn/youguo-skills";
  if (item?.source !== repo || item.sourceType !== "github") return "unmanaged";
  const old = await skillDigest(dest).catch(() => null);
  if (old === digest) return "current";
  if (
    !old ||
    (old !== previous && !Object.values(previousSkills).includes(old))
  )
    return "modified";
  const isolated = join(cwd, "skills-home");
  await mkdir(isolated, { mode: 0o700 });
  await invoke(
    [
      "exec",
      "--yes",
      "--ignore-scripts",
      registry,
      "--package=skills@1.11.0",
      "--",
      "skills",
      "add",
      repo,
      "--skill",
      "youguo",
      "--global",
      "--agent",
      "codex",
      "--yes",
    ],
    cwd,
    {
      ...env,
      HOME: isolated,
      USERPROFILE: isolated,
      XDG_CONFIG_HOME: join(isolated, ".config"),
      GIT_TERMINAL_PROMPT: "0",
      DISABLE_TELEMETRY: "1",
      DO_NOT_TRACK: "1",
    },
    90000
  );
  const isolatedRoot = join(isolated, ".agents");
  const next = await json(join(isolatedRoot, ".skill-lock.json"));
  const source = join(isolatedRoot, bundled);
  if (
    next.skills?.youguo?.source !== repo ||
    next.skills.youguo.sourceType !== "github" ||
    next.version !== tracked.version ||
    !(await stat(source))?.isDirectory() ||
    (await skillDigest(source)) !== digest
  )
    return "external_pending";
  const stage = await mkdtemp(join(root, ".youguo-skill-"));
  const backup = join(stage, "old");
  // Coordinate the final update with the skills CLI's global lock.
  const mutex = lock + ".lock";
  let held = false;
  try {
    const candidate = join(stage, "new");
    await cp(source, candidate, { recursive: true });
    held = await acquire(mutex);
    if (!held) return "external_pending";
    if (
      (await skillDigest(candidate)) !== digest ||
      (await skillDigest(dest)) !== old ||
      (await readFile(lock, "utf8")) !== before
    )
      return "modified";
    await replaceTree(dest, candidate, backup, async () => {
      if ((await readFile(lock, "utf8")) !== before)
        throw Error("LOCK_CHANGED");
      tracked.skills.youguo = {
        ...next.skills.youguo,
        installedAt: item.installedAt,
      };
      await save(lock, tracked);
    });
    return "external_updated";
  } finally {
    if (held) await rm(mutex, { force: true }).catch(() => {});
    if (!(await stat(backup)))
      await rm(stage, { recursive: true, force: true }).catch(() => {});
  }
}

async function install({ target, pkg, latest, home, env, cwd, invoke }) {
  const previous = pkg.youguoSkillDigest ?? previousSkills[pkg.version];
  const unchanged = async () =>
    previous &&
    (await skillDigest(join(target, bundled)).catch(() => null)) === previous;
  if (!(await unchanged())) return { status: "modified_skill" };
  const stage = await mkdtemp(join(dirname(target), ".youguo-upgrade-"));
  const backup = join(stage, "old");
  try {
    await invoke(
      [
        "install",
        "--global",
        "--prefix",
        stage,
        "--ignore-scripts",
        "--no-fund",
        "--no-audit",
        "--engine-strict",
        "--prefer-online",
        "--fetch-retries=1",
        registry,
        "youguo@" + latest,
      ],
      cwd,
      env,
      120000
    );
    const incoming = join(
      stage,
      win ? "node_modules" : "lib/node_modules",
      "youguo"
    );
    await validate(incoming, latest, env, cwd);
    if (await pending(home)) return { status: "pending_delivery" };
    if (
      (await json(join(target, "package.json"))).version !== pkg.version ||
      !(await unchanged())
    )
      return { status: "installation_changed" };
    await replaceTree(target, incoming, backup, () =>
      validate(target, latest, env, cwd)
    );
    return {
      status: "updated",
      currentVersion: latest,
      updated: true,
      previous,
    };
  } finally {
    if (!(await stat(backup)))
      await rm(stage, { recursive: true, force: true }).catch(() => {});
  }
}

async function lockState(path) {
  const state = await stat(path);
  if (!state) return "absent";
  if (!state.isFile()) return "busy";
  const pid = Number(await readFile(path, "utf8").catch(() => ""));
  if (!Number.isSafeInteger(pid) || pid <= 0) return "busy";
  try {
    process.kill(pid, 0);
    return "busy";
  } catch (e) {
    return e.code === "ESRCH" ? "stale" : "busy";
  }
}

export async function upgradeActive(home) {
  return (await lockState(join(home, "upgrade.lock"))) === "busy";
}

async function acquire(path) {
  try {
    await writeFile(path, String(process.pid), { flag: "wx", mode: 0o600 });
    return true;
  } catch (e) {
    if (e.code !== "EEXIST") throw e;
    return false;
  }
}
async function lock(home) {
  const path = join(home, "upgrade.lock");
  if (await acquire(path)) return true;
  const guard = path + ".recover";
  if (!(await acquire(guard))) return false;
  try {
    // A disappearing lock may have a new owner. Only recover a confirmed dead PID.
    if ((await lockState(path)) !== "stale") return false;
    await rm(path);
    return await acquire(path);
  } finally {
    await rm(guard, { force: true });
  }
}
const cacheKey = (target) =>
  createHash("sha256").update(target).digest("hex").slice(0, 16);
export async function upgrade(options = {}, installed, invoke = npm) {
  const current = installed && (await json(join(installed, "package.json")));
  const auto = !!options.auto;
  const checkOnly = !!options.check;
  const result = {
    previousVersion: current?.version,
    currentVersion: current?.version,
    updated: false,
    skillUpdated: false,
  };
  if (auto && process.env.YOUGUO_AUTO_UPGRADE === "0")
    return { ...result, status: "disabled" };
  if (current?.private && !checkOnly)
    return { ...result, status: "source_checkout" };
  const env = childEnv();
  const home = resolve(process.env.YOUGUO_HOME || join(homedir(), ".youguo"));
  let cwd, release;
  try {
    cwd = await mkdtemp(join(tmpdir(), "youguo-upgrade-"));
    const global = current?.private
      ? { target: installed, pkg: current }
      : await npmRoot(cwd, env, installed, invoke);
    if (!global) return { ...result, status: "not_global" };
    const { pkg, target } = global;
    result.previousVersion = result.currentVersion = pkg.version;
    const cache = join(home, "upgrade-" + cacheKey(target) + ".json");
    let last;
    if (!checkOnly) {
      await mkdir(home, { recursive: true, mode: 0o700 });
      const dir = await lstat(home);
      if (
        !dir.isDirectory() ||
        (!win && (dir.uid !== process.getuid() || dir.mode & 0o077))
      )
        return { ...result, status: "unsafe_home" };
      if ((await stat(cache))?.isFile())
        last = await json(cache).catch(() => null);
      if (await pending(home)) return { ...result, status: "pending_delivery" };
      const age = Date.now() - last?.at;
      if (
        auto &&
        !options.force &&
        last?.version === pkg.version &&
        age >= 0 &&
        age < day
      )
        return {
          ...result,
          status: "cached",
          lastStatus: last.status,
          latestVersion: last.latestVersion,
        };
      const file = join(home, "upgrade.lock");
      if (!(await lock(home))) return { ...result, status: "busy" };
      release = () => rm(file, { force: true });
    }
    const latest = JSON.parse(
      await invoke(
        [
          "view",
          "youguo@latest",
          "version",
          "--json",
          registry,
          "--prefer-online",
          "--fetch-retries=0",
          "--fetch-timeout=5000",
        ],
        cwd,
        env,
        8000
      )
    );
    const newer = compare(latest, pkg.version) > 0;
    result.latestVersion = latest;
    result.major = stable(latest)[0] > stable(pkg.version)[0];
    if (checkOnly)
      return { ...result, status: newer ? "available" : "current" };
    let previous = last?.previous;
    if (newer && result.major && (auto || !options["allow-major"]))
      result.status = "major_confirmation";
    else if (newer) {
      try {
        const change = await install({
          target,
          pkg,
          latest,
          home,
          env,
          cwd,
          invoke,
        });
        previous = change.previous;
        delete change.previous;
        Object.assign(result, change);
      } catch (error) {
        if (error.backup)
          return {
            ...result,
            status: "restore_required",
            backup: error.backup,
          };
        return { ...result, status: "install_failed" };
      }
    } else result.status = "current";
    if (result.updated || result.status === "current") {
      const digest = (await json(join(target, "package.json")))
        .youguoSkillDigest;
      if (digest) {
        try {
          result.skill = await syncSkill({
            target,
            digest,
            previous,
            env,
            cwd,
            home: homedir(),
            invoke,
          });
          result.skillUpdated =
            result.skill === "external_updated" ||
            (result.updated && result.skill === "linked");
        } catch (e) {
          result.skill = e.backup ? "restore_required" : "external_pending";
          if (e.backup) result.backup = e.backup;
        }
      }
    }
    await save(cache, {
      at: Date.now(),
      version: result.currentVersion,
      latestVersion: latest,
      status: result.status,
      previous,
    }).catch(() => {});
    return result;
  } catch {
    return { ...result, status: result.updated ? "updated" : "check_failed" };
  } finally {
    if (release) await release().catch(() => {});
    if (cwd) await rm(cwd, { recursive: true, force: true }).catch(() => {});
  }
}

if (
  process.argv[1] &&
  (await realpath(process.argv[1]).catch(() => null)) ===
    fileURLToPath(import.meta.url)
) {
  if (process.argv.length !== 3 || process.argv[2] !== "--auto")
    throw Error("请使用 --auto");
  const result = await upgrade({ auto: true });
  console.log(JSON.stringify(result, null, 2));
  if (
    result.status === "restore_required" ||
    result.skill === "restore_required"
  )
    process.exitCode = 1;
}
