export function aggregateReview(chunkReviews: any[]) {
    const fileMap: Record<string, string[]> = {};

    for (const r of chunkReviews) {
        if (!fileMap[r.filename]) fileMap[r.filename] = [];
        fileMap[r?.filename]?.push(r.summary);
    }

    return {
        reviewed_at: new Date().toISOString(),
        files: Object.entries(fileMap).map(([filename, summaries]) => ({
            filename,
            summary: summaries.join("\n\n"),
        })),
        global_summary: "Auto-generated LLM review for all files.",
    };
}
