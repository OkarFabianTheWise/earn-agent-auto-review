export function chunkContent(text: string, chunkSize = 2000) {
    const chunks: string[] = [];
    let i = 0;

    while (i < text.length) {
        chunks.push(text.slice(i, i + chunkSize));
        i += chunkSize;
    }
    return chunks;
}

export function chunkFiles(files: any[]) {
    return files.flatMap((file) =>
        chunkContent(file.content).map((section, idx) => ({
            filename: file.filename,
            index: idx,
            section,
        }))
    );
}
