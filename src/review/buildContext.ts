import { GithubFetcher } from "../github/fetchRepo";

const CODE_EXTS = new Set([
    "ts",
    "js",
    "rs",
    "sol",
    "py",
    "go",
    "tsx",
    "jsx",
    "java",
    "c",
    "cpp",
    "cs",
]);

const ALLOWLIST_FILES = new Set(["package.json"]);
const IGNORE_DIRS = ["node_modules", "dist", "build", ".next", "out", "public", "target", ".git", "__pycache__", "venv", ".venv", "idl"];

function filterRelevantFiles(files: any[]) {
    return files.filter((f: any) => {
        const path = (f.path || f.filename || "").toString();
        if (!path) return false;

        // Exclude files in ignored directories
        for (const d of IGNORE_DIRS) {
            if (path.includes(`/${d}/`) || path.startsWith(`${d}/`)) return false;
        }

        const name = path.split("/").pop() || "";
        if (ALLOWLIST_FILES.has(name)) return true;

        const ext = name.split(".").pop()?.toLowerCase() || "";
        if (!CODE_EXTS.has(ext)) return false;

        // Skip very large files (by size bytes) if size metadata exists
        if (typeof f.size === "number" && f.size > 500_000) return false;

        return true;
    });
}

export async function buildContext(submission: any) {
    const files = submission.files || [];

    const relevant = filterRelevantFiles(files);
    console.log(`Filtered ${relevant.length} relevant files from ${files.length} total`);

    // If files already include `content`, just return them normalized
    const hasContent = relevant.some((f: any) => typeof f.content === "string");
    if (hasContent) {
        return relevant.map((f: any) => ({ filename: f.path || f.filename, content: f.content }));
    }

    // Otherwise, try to fetch file contents from GitHub if metadata is available
    const metadataName: string | undefined = submission.metadata?.name;
    if (!metadataName) return relevant.map((f: any) => ({ filename: f.path || f.filename, content: "" }));

    const [owner, repo] = metadataName.split("/");
    const fetcher = new GithubFetcher();

    const results: any[] = [];
    for (const f of relevant) {
        const filename = f.path || f.filename || "";
        try {
            const content = await fetcher.fetchFileContent(owner, repo, filename);
            results.push({ filename, content: content ?? "" });
        } catch (err) {
            results.push({ filename, content: "" });
        }
    }

    return results;
}
