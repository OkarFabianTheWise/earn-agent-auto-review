// path: src/review/pipeline.ts
import fs from "fs";
import { loadSubmission } from "./loadSubmission";
import { buildContext } from "./buildContext";
import { chunkFiles } from "./chunkContent";
import { reviewChunks } from "./reviewChunks";
import { aggregateReview } from "./aggregateReview";

export async function runReview(submissionPath: string, outputPath: string = "review.json") {
    console.log(`Loading submission from ${submissionPath}...`);
    const submission = loadSubmission(submissionPath);

    console.log("Building context window...");
    const context = await buildContext(submission);

    console.log("Chunking files...");
    const chunks = chunkFiles(context);
    console.log(`Created ${chunks.length} chunks from ${context.length} files`);

    console.log("Generating LLM reviews...");
    const chunkReviews = await reviewChunks(chunks);

    console.log("Aggregating reviews...");
    const finalReview = aggregateReview(chunkReviews);

    console.log(`Writing review to ${outputPath}...`);
    fs.writeFileSync(outputPath, JSON.stringify(finalReview, null, 2));

    console.log("✓ Review saved!");
    return finalReview;
}
