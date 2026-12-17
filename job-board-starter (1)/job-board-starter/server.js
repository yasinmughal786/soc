
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";

import { loadJobs, searchJobs, findJob } from "./lib/jobs.js";
import {
  loadSavedJobs,
  saveJob,
  removeSavedJob
} from "./lib/saved-jobs.js";

const PORT = Number(process.env.PORT ?? 3000);

function sendJson(res, status, body) {
  res.writeHead(status, {
    "content-type": "application/json; charset=utf-8"
  });
  res.end(JSON.stringify(body));
}

export function createApp() {
  return createServer(async (req, res) => {
    try {
      const url = new URL(req.url ?? "/", "http://localhost");

      // Save a job
      if (req.method === "POST" && url.pathname === "/api/saved-jobs") {
        let body = "";

        for await (const chunk of req) {
          body += chunk;
        }

        const { jobId } = JSON.parse(body);
        const jobs = await loadJobs();

        if (!findJob(jobs, jobId)) {
          return sendJson(res, 404, { error: "Job not found" });
        }

        const savedJobs = await saveJob(jobId);
        return sendJson(res, 200, savedJobs);
      }

      // View saved jobs
      if (req.method === "GET" && url.pathname === "/api/saved-jobs") {
        const jobs = await loadJobs();
        const savedIds = await loadSavedJobs();

        const savedJobs = jobs.filter(job =>
          savedIds.includes(job.id)
        );

        return sendJson(res, 200, savedJobs);
      }

      // Remove a saved job
      if (
        req.method === "DELETE" &&
        url.pathname.startsWith("/api/saved-jobs/")
      ) {
        const jobId = decodeURIComponent(
          url.pathname.slice("/api/saved-jobs/".length)
        );

        const savedJobs = await removeSavedJob(jobId);
        return sendJson(res, 200, savedJobs);
      }

      // Get all jobs and search jobs
      if (req.method === "GET" && url.pathname === "/api/jobs") {
        const jobs = await loadJobs();

        return sendJson(
          res,
          200,
          searchJobs(jobs, url.searchParams.get("q"))
        );
      }

      // Open website
      if (
        req.method === "GET" &&
        (url.pathname === "/" || url.pathname === "/app.js")
      ) {
        const file = url.pathname === "/" ? "index.html" : "app.js";
        const type = file.endsWith(".html")
          ? "text/html"
          : "text/javascript";

        const body = await readFile(
          new URL(`./public/${file}`, import.meta.url)
        );

        res.writeHead(200, {
          "content-type": `${type}; charset=utf-8`
        });

        return res.end(body);
      }

      sendJson(res, 404, { error: "Not found" });

    } catch (err) {
      console.error(err);
      sendJson(res, 500, { error: "Something went wrong" });
    }
  });
}

// Start server
if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  createApp().listen(PORT, () => {
    console.log(`Job board on http://localhost:${PORT}`);
  });
}
