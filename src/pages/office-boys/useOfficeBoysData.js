import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { api } from "../../lib/api.js";
import { belongsToStaff, dayKey, extractRows, todayKey } from "./format.js";

const REFRESH_MS = 20000;

/**
 * Single data source for the whole Office Boys workspace — roster, who's
 * currently on a task, today's task activity (for distance/task-count/
 * expense columns), and lifetime stats used as a fallback in the detail
 * drawer. Everything is real backend data (GET /users, GET /admin/tasks,
 * GET /admin/reimbursements, GET /admin/office-boys/stats); nothing here is
 * invented — a value the backend doesn't return stays undefined and the UI
 * shows "—" for it, same convention the previous pages used.
 *
 * Polls on an interval so the summary strip / table / live map all stay in
 * sync with "live" status the same way the old LiveTracking.jsx did.
 */
export function useOfficeBoysData() {
  const [boys, setBoys] = useState([]);
  const [activeTasks, setActiveTasks] = useState([]);
  const [todaysTasks, setTodaysTasks] = useState([]);
  const [reimbursements, setReimbursements] = useState([]);
  const [officeBoyStats, setOfficeBoyStats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState(null);
  const mounted = useRef(true);

  const load = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    setError("");
    const today = todayKey();
    try {
      const [usersRes, activeRes, todayRes, reimbRes, statsRes] = await Promise.all([
        api.users("page=1&limit=100&role=OFFICE_BOY"),
        api.adminTasks("status=IN_PROGRESS&page=1&limit=100"),
        api.adminTasks(`from=${today}&to=${today}&page=1&limit=100`).catch(() => null),
        api.reimbursements("").catch(() => null),
        api.adminOfficeBoyStats().catch(() => null),
      ]);
      if (!mounted.current) return;
      setBoys(extractRows(usersRes));
      setActiveTasks(extractRows(activeRes));
      setTodaysTasks(todayRes ? extractRows(todayRes) : []);
      const reimbPayload = reimbRes?.data ?? reimbRes;
      const reimbRows = Array.isArray(reimbPayload)
        ? reimbPayload
        : reimbPayload?.rows || reimbPayload?.items || [];
      setReimbursements(Array.isArray(reimbRows) ? reimbRows : []);
      const statsPayload = statsRes?.data ?? statsRes;
      const statsRows = Array.isArray(statsPayload?.rows)
        ? statsPayload.rows
        : Array.isArray(statsPayload)
        ? statsPayload
        : [];
      setOfficeBoyStats(statsRows);
      setLastUpdated(Date.now());
    } catch (e) {
      if (mounted.current) setError(e.message || "Unable to load live office-boys data.");
    } finally {
      if (mounted.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    mounted.current = true;
    load();
    const interval = setInterval(() => load(true), REFRESH_MS);
    return () => {
      mounted.current = false;
      clearInterval(interval);
    };
  }, [load]);

  const taskByOfficeBoy = useMemo(() => {
    const map = new Map();
    activeTasks.forEach((t) => {
      const id = t.officeBoyId ?? t.employee?.id ?? t.officeBoy?.id;
      if (id != null) map.set(String(id), t);
    });
    return map;
  }, [activeTasks]);

  const todaysTasksByOfficeBoy = useMemo(() => {
    const map = new Map();
    todaysTasks.forEach((t) => {
      const id = t.officeBoyId ?? t.employee?.id ?? t.officeBoy?.id;
      if (id == null) return;
      const key = String(id);
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(t);
    });
    return map;
  }, [todaysTasks]);

  const today = todayKey();
  const todaysReimbByOfficeBoy = useMemo(() => {
    const map = new Map();
    reimbursements
      .filter((r) => dayKey(r.createdAt || r.date || r.entryDate) === today)
      .forEach((r) => {
        const id = r.officeBoyId ?? r.employee?.id ?? r.officeBoy?.id ?? r.userId;
        if (id == null) return;
        const key = String(id);
        if (!map.has(key)) map.set(key, []);
        map.get(key).push(r);
      });
    return map;
  }, [reimbursements, today]);

  const statsByOfficeBoy = useMemo(() => {
    const map = new Map();
    officeBoyStats.forEach((s) => {
      const id = s.officeBoyId ?? s.userId ?? s.id;
      if (id != null) map.set(String(id), s);
    });
    return map;
  }, [officeBoyStats]);

  /** Rich per-boy row used by the summary strip, table, and live map. */
  const rows = useMemo(
    () =>
      boys.map((b) => {
        const key = String(b.id);
        const task = taskByOfficeBoy.get(key);
        const dayTasks = todaysTasksByOfficeBoy.get(key) || [];
        const dayReimb = todaysReimbByOfficeBoy.get(key) || [];
        const stats = statsByOfficeBoy.get(key);
        const status = b.isActive === false ? "OFFLINE" : task ? "ON_TASK" : "AVAILABLE";
        const todaysDistanceMeters = dayTasks.reduce((sum, t) => sum + Number(t.distanceMeters || 0), 0);
        const todaysExpenses = dayReimb.reduce(
          (sum, r) => sum + Number(r.amount ?? r.reimbursementAmount ?? r.totalAmount ?? 0),
          0
        );
        return {
          id: b.id,
          name: b.name,
          phone: b.phone,
          email: b.email,
          isActive: b.isActive !== false,
          status,
          task,
          currentTaskLabel: task
            ? task.title || task.description || task.destination || task.location || "On an active task"
            : null,
          todaysDistanceMeters,
          todaysTaskCount: dayTasks.length,
          todaysExpenses,
          stats,
        };
      }),
    [boys, taskByOfficeBoy, todaysTasksByOfficeBoy, todaysReimbByOfficeBoy, statsByOfficeBoy]
  );

  const summary = useMemo(() => {
    const onTask = rows.filter((r) => r.status === "ON_TASK").length;
    const available = rows.filter((r) => r.status === "AVAILABLE").length;
    const offline = rows.filter((r) => r.status === "OFFLINE").length;
    return {
      total: rows.length,
      onTask,
      available,
      offline,
      todaysTasks: rows.reduce((sum, r) => sum + r.todaysTaskCount, 0),
      todaysDistanceMeters: rows.reduce((sum, r) => sum + r.todaysDistanceMeters, 0),
      todaysExpenses: rows.reduce((sum, r) => sum + r.todaysExpenses, 0),
    };
  }, [rows]);

  return {
    rows,
    summary,
    loading,
    error,
    lastUpdated,
    refresh: () => load(),
    tasksRaw: { activeTasks, todaysTasks },
  };
}

export function belongsToStaffRow(row, staffId) {
  return belongsToStaff(row, staffId);
}
