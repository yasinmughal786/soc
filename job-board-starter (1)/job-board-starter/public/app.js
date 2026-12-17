
const list = document.getElementById("jobs");
const savedList = document.getElementById("saved-jobs");
const search = document.getElementById("search");

// Display all jobs
async function show(query = "") {
  const res = await fetch(`/api/jobs?q=${encodeURIComponent(query)}`);
  const jobs = await res.json();

  list.innerHTML = "";

  for (const job of jobs) {
    const li = document.createElement("li");

    const details = document.createElement("p");
    details.textContent = `${job.title} at ${job.company}, ${job.location}. Rs ${job.stipend.toLocaleString("en-IN")} a month.`;

    const button = document.createElement("button");
    button.textContent = "Save Job";

    button.addEventListener("click", async () => {
      const response = await fetch("/api/saved-jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jobId: job.id })
      });

      if (response.ok) {
        await showSavedJobs();
        button.textContent = "Saved!";
      } else {
        alert("Could not save this job.");
      }
    });

    li.append(details, button);
    list.append(li);
  }
}

// Display saved jobs
async function showSavedJobs() {
  const res = await fetch("/api/saved-jobs");
  const jobs = await res.json();

  savedList.innerHTML = "";

  for (const job of jobs) {
    const li = document.createElement("li");
    li.textContent = `${job.title} at ${job.company} `;

    const button = document.createElement("button");
    button.textContent = "Remove";

    button.addEventListener("click", async () => {
      const response = await fetch(
        `/api/saved-jobs/${encodeURIComponent(job.id)}`,
        { method: "DELETE" }
      );

      if (response.ok) {
        await showSavedJobs();
      }
    });

    li.append(button);
    savedList.append(li);
  }
}

// Search jobs
search.addEventListener("input", () => show(search.value));

// Load jobs when website opens
show();
showSavedJobs();
