import { readFile, writeFile } from "node:fs/promises";

const FILE = new URL("../saved-jobs.json", import.meta.url);

export async function loadSavedJobs() {
  const data = await readFile(FILE, "utf8");
  return JSON.parse(data);
}

export async function saveJob(jobId) {
  const savedJobs = await loadSavedJobs();

  if (savedJobs.includes(jobId)) {
    return savedJobs;
  }

  savedJobs.push(jobId);

  await writeFile(FILE, JSON.stringify(savedJobs, null, 2));

  return savedJobs;
}

export async function removeSavedJob(jobId) {
  const savedJobs = await loadSavedJobs();

  const updatedJobs = savedJobs.filter(id => id !== jobId);

  await writeFile(FILE, JSON.stringify(updatedJobs, null, 2));

  return updatedJobs;
}