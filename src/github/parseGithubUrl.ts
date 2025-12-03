export function parseGithubUrl(url: string) {
    const parts = url.replace("https://github.com/", "").split("/");

    const owner = parts[0]!;
    const repo = parts[1]!;

    // Pull request
    if (parts[2] === "pull") {
        const prNumber = Number(parts[3]!);
        return { type: "pr" as const, owner, repo, prNumber };
    }

    return { type: "repo" as const, owner, repo };
}
