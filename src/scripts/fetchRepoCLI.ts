#!/usr/bin/env ts-node

// src/scripts/fetchRepoCLI.ts
import dotenv from "dotenv";
dotenv.config();

import { fetchSubmission } from "../github/fetchSubmission";
import { runReview } from "../review/pipeline";
import fs from "fs";

(async () => {
    const url = process.argv[2];
    const command = process.argv[2];

    // If command is "review", run the review pipeline
    if (command === "review") {
        const submissionPath = process.argv[3] || "submission.json";
        const outputPath = process.argv[4] || "review.json";
        await runReview(submissionPath, outputPath);
        return;
    }

    // Otherwise, fetch the submission
    if (!url) {
        console.error("Usage:");
        console.error("  pnpm fetch <url>                    - Fetch repo and save to submission.json");
        console.error("  pnpm fetch review [input] [output]  - Run LLM review pipeline");
        process.exit(1);
    }

    const data = await fetchSubmission(url);
    fs.writeFileSync("submission.json", JSON.stringify(data, null, 2));
    console.log("Saved to submission.json");
})();
