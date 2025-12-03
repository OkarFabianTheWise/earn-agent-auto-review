import fs from "fs";

export function loadSubmission(path: string) {
    const raw = fs.readFileSync(path, "utf8");
    return JSON.parse(raw);
}
