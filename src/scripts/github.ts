// Reads public release and repository data from the GitHub REST API in the visitor's browser.
// The site is static, so new cross-platform installers appear without a rebuild.
// Responses are cached for 10 minutes in sessionStorage to stay well under the
// unauthenticated rate limit (60 requests per hour per visitor).

import { repo, type ArchId, type PlatformId } from '../config';

export interface PackageAsset {
  name: string;
  platform: PlatformId;
  arch: ArchId;
  format: string;
  label: string;
  recommended: boolean;
  size: number;
  downloadUrl: string;
  sha256: string | null;
  checksumUrl: string | null;
}

export interface ReleaseBuild {
  tag: string;
  title: string;
  commit: string;
  publishedAt: Date;
  prerelease: boolean;
  pageUrl: string;
  checksumsUrl: string | null;
  assets: PackageAsset[];
}

export interface RepoStats {
  stars: number;
  forks: number;
  openIssues: number;
  pushedAt: Date;
  license: string | null;
}

const TTL = 10 * 60 * 1000;

async function cached<T>(key: string, url: string): Promise<T> {
  try {
    const hit = sessionStorage.getItem(key);
    if (hit) {
      const { at, data } = JSON.parse(hit);
      if (Date.now() - at < TTL) return data as T;
    }
  } catch {
    /* storage unavailable: fetch every time */
  }
  const res = await fetch(url, { headers: { Accept: 'application/vnd.github+json' } });
  if (!res.ok) throw new Error(res.status === 403 ? 'rate-limited' : `http-${res.status}`);
  const data = (await res.json()) as T;
  try {
    sessionStorage.setItem(key, JSON.stringify({ at: Date.now(), data }));
  } catch {
    /* ignore */
  }
  return data;
}

interface ApiAsset {
  name: string;
  size: number;
  browser_download_url: string;
  digest?: string | null;
}
interface ApiRelease {
  tag_name: string;
  name: string | null;
  draft: boolean;
  prerelease: boolean;
  published_at: string;
  html_url: string;
  target_commitish: string;
  assets: ApiAsset[];
}

function classifyAsset(name: string): Omit<PackageAsset, 'name' | 'size' | 'downloadUrl' | 'sha256' | 'checksumUrl'> | null {
  if (name.endsWith('.sha256') || name === 'SHA256SUMS.txt') return null;
  const lower = name.toLowerCase();
  const isArm = /arm64|aarch64/.test(lower);
  const arch: ArchId = isArm ? 'arm64' : 'x64';

  if (lower.endsWith('.exe')) {
    return { platform: 'windows', arch, format: '.exe', label: 'NSIS installer', recommended: true };
  }
  if (lower.endsWith('.msi')) {
    return { platform: 'windows', arch, format: '.msi', label: 'WiX installer', recommended: false };
  }
  if (lower.endsWith('.zip') && lower.includes('windows')) {
    return { platform: 'windows', arch, format: '.zip', label: 'Portable zip', recommended: false };
  }
  if (lower.endsWith('.deb')) {
    return { platform: 'linux', arch, format: '.deb', label: 'Debian / Ubuntu', recommended: false };
  }
  if (lower.endsWith('.rpm')) {
    return { platform: 'linux', arch, format: '.rpm', label: 'Fedora / RHEL / openSUSE', recommended: false };
  }
  if (lower.endsWith('.appimage')) {
    return { platform: 'linux', arch, format: '.AppImage', label: 'Portable AppImage', recommended: true };
  }
  if (lower.endsWith('.tar.gz') && lower.includes('linux')) {
    return { platform: 'linux', arch, format: '.tar.gz', label: 'Portable archive', recommended: false };
  }
  if (lower.endsWith('.dmg')) {
    return { platform: 'macos', arch: 'arm64', format: '.dmg', label: 'Disk image', recommended: true };
  }
  if (lower.endsWith('.tar.gz') && lower.includes('macos')) {
    return { platform: 'macos', arch: 'arm64', format: '.tar.gz', label: 'App archive', recommended: false };
  }
  return null;
}

const formatOrder: Record<string, number> = {
  '.exe': 0,
  '.msi': 1,
  '.zip': 2,
  '.AppImage': 0,
  '.deb': 1,
  '.rpm': 2,
  '.dmg': 0,
  '.tar.gz': 3,
};

let buildsPromise: Promise<ReleaseBuild[]> | null = null;

/** Published releases with classified platform packages, newest first. */
export function getBuilds(): Promise<ReleaseBuild[]> {
  buildsPromise ??= loadBuilds();
  return buildsPromise;
}

async function loadBuilds(): Promise<ReleaseBuild[]> {
  const releases = await cached<ApiRelease[]>(
    `orqis-releases-${repo.owner}`,
    `${repo.api}/releases?per_page=30`,
  );
  return releases
    .filter((r) => !r.draft)
    .map((r) => {
      const byName = new Map(r.assets.map((a) => [a.name, a]));
      const checksums = byName.get('SHA256SUMS.txt');
      const assets: PackageAsset[] = [];

      for (const a of r.assets) {
        const meta = classifyAsset(a.name);
        if (!meta) continue;
        const shaAsset = byName.get(`${a.name}.sha256`);
        const digest = a.digest?.startsWith('sha256:') ? a.digest.slice(7) : null;
        assets.push({
          ...meta,
          name: a.name,
          size: a.size,
          downloadUrl: a.browser_download_url,
          sha256: digest,
          checksumUrl: shaAsset?.browser_download_url ?? null,
        });
      }

      if (!assets.length) return null;

      assets.sort((a, b) => {
        if (a.platform !== b.platform) return a.platform.localeCompare(b.platform);
        if (a.arch !== b.arch) return a.arch === 'x64' ? -1 : 1;
        return (formatOrder[a.format] ?? 9) - (formatOrder[b.format] ?? 9);
      });

      const fromTag = r.tag_name.startsWith('preview-')
        ? r.tag_name.slice('preview-'.length)
        : r.tag_name.startsWith('windows-')
          ? r.tag_name.slice('windows-'.length)
          : r.target_commitish;

      return {
        tag: r.tag_name,
        title: r.name || r.tag_name,
        commit: /^[0-9a-f]{7,40}$/i.test(fromTag) ? fromTag.slice(0, 7) : '',
        publishedAt: new Date(r.published_at),
        prerelease: r.prerelease,
        pageUrl: r.html_url,
        checksumsUrl: checksums?.browser_download_url ?? null,
        assets,
      } satisfies ReleaseBuild;
    })
    .filter((b): b is ReleaseBuild => b !== null)
    .sort((a, b) => b.publishedAt.getTime() - a.publishedAt.getTime());
}

export function pickPrimaryAsset(
  build: ReleaseBuild,
  platform: PlatformId,
  arch: ArchId,
): PackageAsset | undefined {
  const onPlatform = build.assets.filter((a) => a.platform === platform);
  if (!onPlatform.length) return build.assets[0];
  const exactArch = onPlatform.filter((a) => a.arch === arch);
  const pool = exactArch.length ? exactArch : onPlatform;
  return pool.find((a) => a.recommended) ?? pool[0];
}

export async function getRepoStats(): Promise<RepoStats> {
  const r = await cached<{
    stargazers_count: number;
    forks_count: number;
    open_issues_count: number;
    pushed_at: string;
    license: { spdx_id: string } | null;
  }>(`orqis-repo-${repo.owner}`, repo.api);
  return {
    stars: r.stargazers_count,
    forks: r.forks_count,
    openIssues: r.open_issues_count,
    pushedAt: new Date(r.pushed_at),
    license: r.license?.spdx_id ?? null,
  };
}

// Formatting helpers --------------------------------------------------------

export const formatSize = (bytes: number) =>
  bytes >= 1e9 ? `${(bytes / 1e9).toFixed(2)} GB` : `${Math.round(bytes / 1e6)} MB`;

export const formatDate = (d: Date) =>
  d.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });

export function timeAgo(d: Date): string {
  const s = (Date.now() - d.getTime()) / 1000;
  const rtf = new Intl.RelativeTimeFormat(undefined, { numeric: 'auto' });
  const steps: [number, Intl.RelativeTimeFormatUnit][] = [
    [60, 'second'],
    [60, 'minute'],
    [24, 'hour'],
    [30, 'day'],
    [12, 'month'],
    [Infinity, 'year'],
  ];
  let v = s;
  for (const [size, unit] of steps) {
    if (Math.abs(v) < size) return rtf.format(-Math.round(v), unit);
    v /= size;
  }
  return formatDate(d);
}

export const compact = (n: number) =>
  new Intl.NumberFormat(undefined, { notation: 'compact' }).format(n);

/** Best guess at the visitor's OS and CPU architecture for tailoring downloads. */
export async function detectPlatform(): Promise<{ os: PlatformId | 'mobile' | 'other'; arch: ArchId }> {
  const nav = navigator as Navigator & {
    userAgentData?: {
      platform?: string;
      mobile?: boolean;
      getHighEntropyValues?: (hints: string[]) => Promise<{ architecture?: string }>;
    };
  };
  const ua = navigator.userAgent.toLowerCase();
  const p = (nav.userAgentData?.platform || ua).toLowerCase();

  let arch: ArchId = /aarch64|arm64/.test(ua) ? 'arm64' : 'x64';
  if (nav.userAgentData?.getHighEntropyValues) {
    try {
      const info = await nav.userAgentData.getHighEntropyValues(['architecture']);
      if (info.architecture && /arm/.test(info.architecture.toLowerCase())) arch = 'arm64';
    } catch {
      /* keep UA heuristic */
    }
  }

  if (nav.userAgentData?.mobile || /android|iphone|ipad|mobile/.test(p)) return { os: 'mobile', arch };
  if (p.includes('win')) return { os: 'windows', arch };
  if (p.includes('mac')) return { os: 'macos', arch: 'arm64' };
  if (p.includes('linux') || p.includes('cros')) return { os: 'linux', arch };
  return { os: 'other', arch };
}
