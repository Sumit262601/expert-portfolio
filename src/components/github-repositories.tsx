"use client";

import { useEffect, useState } from "react";
import { ExternalLink, GitFork, Star } from "lucide-react";

interface GitHubRepository {
  id: number;
  name: string;
  description: string | null;
  html_url: string;
  stargazers_count: number;
  language: string | null;
  fork: boolean;
}

interface GitHubProfileData {
  publicRepos: number;
  repositories: GitHubRepository[];
}

function getGitHubUsername(githubUrl: string): string | null {
  try {
    const profileUrl = new URL(githubUrl);
    const username = profileUrl.pathname.split("/").filter(Boolean)[0];

    if (
      profileUrl.protocol !== "https:" ||
      profileUrl.hostname !== "github.com" ||
      !username ||
      !/^[A-Za-z0-9](?:[A-Za-z0-9-]{0,37}[A-Za-z0-9])?$/.test(username)
    ) {
      return null;
    }

    return username;
  } catch {
    return null;
  }
}

export function GitHubRepositories({ githubUrl }: { githubUrl: string }) {
  const username = getGitHubUsername(githubUrl);
  const [data, setData] = useState<GitHubProfileData | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!username) {
      setError(true);
      return;
    }
    const validUsername = username;

    const controller = new AbortController();
    let active = true;
    const timeoutId = window.setTimeout(() => controller.abort(), 15_000);

    async function loadRepositories() {
      try {
        const response = await fetch(
          `/api/github-profile?username=${encodeURIComponent(validUsername)}`,
          { signal: controller.signal }
        );
        if (!response.ok) {
          throw new Error("Unable to load public repositories.");
        }

        const result = (await response.json()) as GitHubProfileData;
        if (active) {
          setData(result);
        }
      } catch {
        if (active) {
          setError(true);
        }
      } finally {
        window.clearTimeout(timeoutId);
      }
    }

    void loadRepositories();
    return () => {
      active = false;
      window.clearTimeout(timeoutId);
      controller.abort();
    };
  }, [username]);

  return (
    <div className="text-[#26352c] dark:text-[#eef4f0]">
      <header className="mb-8 space-y-3">
        <h2 className="font-[var(--font-sora)] text-3xl font-bold tracking-[-0.045em] sm:text-[44px] sm:leading-tight">
          GitHub Repositories
        </h2>
        <p className="text-base text-[#68776d] dark:text-[#8a9a91]">
          Explore my recent public projects and open-source work.
        </p>
      </header>

      <div className="rounded-[18px] border border-[#dce7df] bg-white p-5 shadow-[0_10px_40px_rgba(27,89,48,0.06)] sm:p-7 dark:border-[#1d2823] dark:bg-[#0d1210] dark:shadow-[0_0_42px_rgba(38,166,65,0.07)]">
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs text-[#68776d] dark:text-[#8a9a91]">
              Public repositories
            </p>
            {data ? (
              <p className="mt-1 font-[var(--font-sora)] text-3xl font-semibold">
                {data.publicRepos.toLocaleString()}
              </p>
            ) : error ? (
              <p className="mt-1 text-sm text-[#68776d] dark:text-[#8a9a91]">
                Repository details are unavailable right now.
              </p>
            ) : (
              <div
                aria-label="Loading GitHub repositories"
                aria-busy="true"
                className="mt-2 h-8 w-20 animate-pulse rounded bg-muted motion-reduce:animate-none"
              />
            )}
          </div>
          <a
            href={githubUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex w-fit items-center gap-2 rounded-full border border-[#dce7df] px-4 py-2 text-sm font-medium transition-colors hover:bg-muted dark:border-[#1d2823]"
          >
            View GitHub profile
            <ExternalLink aria-hidden="true" className="size-4" />
          </a>
        </div>

        {error ? (
          <p role="status" className="text-sm text-[#68776d] dark:text-[#8a9a91]">
            Could not load the public repository list. GitHub may be temporarily
            unavailable.
          </p>
        ) : !data ? (
          <div
            aria-hidden="true"
            className="grid gap-3 sm:grid-cols-2"
          >
            {Array.from({ length: 4 }, (_, index) => (
              <div
                key={index}
                className="h-28 animate-pulse rounded-xl bg-muted motion-reduce:animate-none"
              />
            ))}
          </div>
        ) : data.repositories.length === 0 ? (
          <p className="text-sm text-[#68776d] dark:text-[#8a9a91]">
            No public repositories to show yet.
          </p>
        ) : (
          <>
            <h3 className="mb-3 text-sm font-medium text-[#68776d] dark:text-[#8a9a91]">
              Recent public repositories
            </h3>
            <ul className="grid gap-3 sm:grid-cols-2">
              {data.repositories.map((repository) => (
                <li key={repository.id}>
                  <a
                    href={repository.html_url}
                    target="_blank"
                    rel="noreferrer"
                    className="flex h-full flex-col rounded-xl border border-[#e1e9e3] p-4 transition-colors hover:border-emerald-500/50 dark:border-[#1d2823]"
                  >
                    <span className="flex items-center justify-between gap-3 font-medium">
                      <span className="truncate">{repository.name}</span>
                      <ExternalLink
                        aria-hidden="true"
                        className="size-4 shrink-0 text-[#68776d] dark:text-[#8a9a91]"
                      />
                    </span>
                    <span className="mt-2 line-clamp-2 min-h-10 text-sm text-[#68776d] dark:text-[#8a9a91]">
                      {repository.description || "No description provided."}
                    </span>
                    <span className="mt-4 flex items-center gap-4 text-xs text-[#68776d] dark:text-[#8a9a91]">
                      {repository.language && (
                        <span>{repository.language}</span>
                      )}
                      <span className="inline-flex items-center gap-1">
                        <Star aria-hidden="true" className="size-3.5" />
                        {repository.stargazers_count.toLocaleString()}
                      </span>
                      {repository.fork && (
                        <span className="inline-flex items-center gap-1">
                          <GitFork aria-hidden="true" className="size-3.5" />
                          Fork
                        </span>
                      )}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </div>
  );
}
