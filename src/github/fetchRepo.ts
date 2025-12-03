import { Octokit } from "@octokit/rest";

// --- helpers ---
const BINARY_EXTS = ["png", "jpg", "jpeg", "gif", "exe", "zip", "mp4", "mov"];

export class GithubFetcher {
    octokit: Octokit;

    constructor() {
        this.octokit = new Octokit({
            auth: process.env.GITHUB_TOKEN,
        });
    }

    async fetchRepoMetadata(owner: string, repo: string) {
        const res = await this.octokit.repos.get({ owner, repo });
        return {
            name: res.data.full_name,
            description: res.data.description,
            stars: res.data.stargazers_count,
            forks: res.data.forks_count,
            language: res.data.language,
            sizeKB: res.data.size,
            archived: res.data.archived,
            disabled: res.data.disabled
        };
    }

    async fetchRepoFileTree(owner: string, repo: string) {
        const res = await this.octokit.repos.getContent({
            owner,
            repo,
            path: "",
        });

        const files: any[] = [];

        const traverse = async (pathStr: string) => {
            const data = await this.octokit.repos.getContent({
                owner,
                repo,
                path: pathStr,
            });

            if (Array.isArray(data.data)) {
                for (const item of data.data) {
                    if (item.type === "dir") {
                        // skip node_modules or dist
                        if (["node_modules", "dist", "build"].includes(item.name)) continue;
                        await traverse(item.path);
                    } else {
                        const ext = item.name.split(".").pop()?.toLowerCase() ?? "";
                        if (BINARY_EXTS.includes(ext)) continue;

                        files.push({
                            path: item.path,
                            size: item.size,
                            sha: item.sha,
                        });
                    }
                }
            }
        };

        await traverse("");

        return files;
    }

    async fetchPRDiff(owner: string, repo: string, prNumber: number) {
        const res = await this.octokit.pulls.get({
            owner,
            repo,
            pull_number: prNumber,
            mediaType: { format: "diff" },
        });

        return res.data as unknown as string; // raw diff
    }

    async fetchFileContent(owner: string, repo: string, path: string) {
        try {
            const res = await this.octokit.repos.getContent({ owner, repo, path });

            // If it's an array, it's a directory
            if (Array.isArray(res.data)) return null;

            // res.data should have a `content` field that's base64 encoded
            // @ts-ignore
            const encoded = res.data.content as string | undefined;
            if (!encoded) return null;

            return Buffer.from(encoded, "base64").toString("utf8");
        } catch (err) {
            return null;
        }
    }
}
