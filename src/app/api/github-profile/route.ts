import { unstable_cache } from "next/cache";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

const USERNAME_PATTERN = /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,37}[A-Za-z0-9])?$/;
const REPOSITORY_LIMIT = 6;

interface GitHubUserResponse {
  public_repos: number;
}

interface GitHubRepositoryResponse {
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
  repositories: GitHubRepositoryResponse[];
}

const getGitHubProfile = unstable_cache(
  async (username: string): Promise<GitHubProfileData | null> => {
    const headers = { Accept: "application/vnd.github+json" };
    const profileResponse = await fetch(
      `https://api.github.com/users/${encodeURIComponent(username)}`,
      { headers, signal: AbortSignal.timeout(10_000) }
    );

    if (profileResponse.status === 404) {
      return null;
    }
    if (!profileResponse.ok) {
      throw new Error(
        `GitHub profile request failed with status ${profileResponse.status}.`
      );
    }

    const profile = (await profileResponse.json()) as GitHubUserResponse;
    const repositoriesResponse = await fetch(
      `https://api.github.com/users/${encodeURIComponent(username)}/repos?sort=updated&per_page=${REPOSITORY_LIMIT}`,
      { headers, signal: AbortSignal.timeout(10_000) }
    );

    if (!repositoriesResponse.ok) {
      throw new Error(
        `GitHub repositories request failed with status ${repositoriesResponse.status}.`
      );
    }

    const repositories =
      (await repositoriesResponse.json()) as GitHubRepositoryResponse[];

    return {
      publicRepos: profile.public_repos,
      repositories,
    };
  },
  ["github-public-profile"],
  { revalidate: 3600 }
);

export async function GET(request: Request) {
  const username = new URL(request.url).searchParams.get("username");
  if (!username || !USERNAME_PATTERN.test(username)) {
    return NextResponse.json(
      { error: "A valid GitHub username is required." },
      { status: 400 }
    );
  }

  try {
    const profile = await getGitHubProfile(username);
    if (!profile) {
      return NextResponse.json(
        { error: "That GitHub profile could not be found." },
        { status: 404 }
      );
    }

    return NextResponse.json(profile);
  } catch (error) {
    console.error("Unable to load GitHub public repositories:", error);
    return NextResponse.json(
      { error: "GitHub repositories are temporarily unavailable." },
      { status: 502 }
    );
  }
}
