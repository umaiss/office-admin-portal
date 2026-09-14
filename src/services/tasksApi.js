/**
 * Tasks API layer — /api/v1/tasks/* (Tasks tag in Swagger).
 *
 * These are the "office boy" self-service task endpoints: create -> start
 * -> track (GPS points) -> end -> settle -> attach a receipt -> submit.
 * They act on the signed-in user's OWN tasks ("List my tasks", "My
 * statistics"), which is a mobile/office-boy-app flow rather than
 * something the admin portal currently has a page for — the admin side
 * already has read access to every office boy's tasks via
 * `api.adminTasks` / `api.adminTask` / `api.export("/admin/tasks/export...")`
 * in lib/api.js.
 *
 * Added here for completeness with the documented API surface and for any
 * future admin-portal feature that needs it (e.g. GET /tasks/{id} now
 * returns the task's GPS route — see AdminController_getTask_v1's admin
 * equivalent for the read-only admin view of that same route data).
 * Nothing in the app calls these yet.
 */

import { apiFetch } from "./apiClient.js";

// POST /api/v1/tasks — Create a task
export function createTask(body) {
  return apiFetch("/tasks", { method: "POST", body });
}

// GET /api/v1/tasks — List my tasks (task history)
export function listMyTasks(query = {}) {
  return apiFetch("/tasks", { query });
}

// GET /api/v1/tasks/{id} — Get one task with its route
export function getTask(id) {
  return apiFetch(`/tasks/${id}`);
}

// POST /api/v1/tasks/{id}/start — Start a task
export function startTask(id) {
  return apiFetch(`/tasks/${id}/start`, { method: "POST" });
}

// POST /api/v1/tasks/{id}/locations — Upload a batch of GPS points
export function addTaskLocations(id, points) {
  return apiFetch(`/tasks/${id}/locations`, { method: "POST", body: { points } });
}

// POST /api/v1/tasks/{id}/end — End a task
export function endTask(id) {
  return apiFetch(`/tasks/${id}/end`, { method: "POST" });
}

// PATCH /api/v1/tasks/{id}/settlement — Record the amounts received and returned
export function settleTask(id, body) {
  return apiFetch(`/tasks/${id}/settlement`, { method: "PATCH", body });
}

// POST /api/v1/tasks/{id}/receipt — Upload (or replace) the receipt
export function uploadTaskReceipt(id, file) {
  const form = new FormData();
  form.append("file", file);
  return apiFetch(`/tasks/${id}/receipt`, { method: "POST", body: form });
}

// GET /api/v1/tasks/{id}/receipt — Download the receipt
export async function downloadTaskReceipt(id) {
  const res = await apiFetch(`/tasks/${id}/receipt`, { raw: true });
  if (!res.ok) throw new Error(`Request failed (${res.status})`);
  return res.blob();
}

// DELETE /api/v1/tasks/{id}/receipt — Remove the receipt
export function deleteTaskReceipt(id) {
  return apiFetch(`/tasks/${id}/receipt`, { method: "DELETE" });
}

// POST /api/v1/tasks/{id}/submit — Submit the task
export function submitTask(id) {
  return apiFetch(`/tasks/${id}/submit`, { method: "POST" });
}

// POST /api/v1/tasks/{id}/cancel — Cancel a task
export function cancelTask(id) {
  return apiFetch(`/tasks/${id}/cancel`, { method: "POST" });
}

// GET /api/v1/tasks/stats — My statistics (KPI)
export function getMyTaskStats(query = {}) {
  return apiFetch("/tasks/stats", { query });
}
