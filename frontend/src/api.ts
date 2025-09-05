export async function createPipeline(pipeline: any) {
  const res = await fetch("http://localhost:8000/pipelines", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(pipeline),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function startRun(pipeline_id: string) {
  const res = await fetch("http://localhost:8000/runs", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ pipeline_id }),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function kickRun(run_id: string) {
  const res = await fetch(`http://localhost:8000/runs/${run_id}/start`, {
    method: "POST",
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}
