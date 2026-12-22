import { access } from "node:fs/promises";
import { constants } from "node:fs";

let resolvedPath;

export async function resolveFfmpegPath() {
    if (resolvedPath !== undefined)
        return resolvedPath;

    const candidates = [];
    if (process.env.FFMPEG_PATH)
        candidates.push(process.env.FFMPEG_PATH);

    try {
        const bundled = await import("ffmpeg-static");
        if (bundled.default)
            candidates.push(bundled.default);
    }
    catch (error) {
        console.warn("Bundled FFmpeg could not be loaded:", error.message);
    }

    candidates.push("/usr/bin/ffmpeg", "/usr/local/bin/ffmpeg");

    for (const candidate of candidates) {
        if (!candidate)
            continue;
        try {
            await access(candidate, constants.X_OK);
            resolvedPath = candidate;
            return candidate;
        }
        catch {
            // Try the next bundled or system location.
        }
    }

    resolvedPath = null;
    return null;
}
