import { GithubFetcher } from "./fetchRepo";
import { parseGithubUrl } from "./parseGithubUrl";

export async function fetchSubmission(url: string) {
    const { type, owner, repo, prNumber } = parseGithubUrl(url);
    const fetcher = new GithubFetcher();

    const metadata = await fetcher.fetchRepoMetadata(owner, repo);

    if (type === "repo") {
        const files = await fetcher.fetchRepoFileTree(owner, repo);
        return { type, metadata, files };
    }

    if (type === "pr") {
        const diff = await fetcher.fetchPRDiff(owner, repo, prNumber);
        return { type, metadata, diff };
    }
}
