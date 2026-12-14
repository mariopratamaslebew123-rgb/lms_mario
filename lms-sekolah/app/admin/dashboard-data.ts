import os from "os";
import mongoose from "mongoose";

import Kelas from "@/models/Kelas";
import User from "@/models/User";
import type { IconName } from "./icons";

/* =========================================================
   Pengambilan data dasbor admin dari MongoDB.
   Dipanggil dari page.tsx (server component).

   Catatan: waktu pembuatan data diambil dari _id MongoDB
   (ObjectId menyimpan timestamp), jadi tidak butuh field
   createdAt di model.
========================================================= */

const MONGODB_URI = process.env.MONGODB_URI;
const TZ = "Asia/Jakarta";
const DAY = 24 * 60 * 60 * 1000;
// batas penyimpanan untuk persen "Database Storage" (default: paket gratis Atlas 512 MB)
const DB_LIMIT_MB = Number(process.env.DB_STORAGE_LIMIT_MB) || 512;

async function connectDB() {
  if (!MONGODB_URI) {
    throw new Error("MONGODB_URI belum tersedia");
  }

  if (mongoose.connection.readyState === 1) {
    return;
  }

  await mongoose.connect(MONGODB_URI);
}

/* ---------- TIPE ---------- */

export type StatItem = {
  label: string;
  value: string;
  trend: string | null;
  up: boolean;
  icon: IconName;
  tone: "orange" | "slate" | "blue" | "green";
};

export type WeeklyItem = {
  day: string;
  siswa: number; // tinggi batang (%)
  guru: number;
  siswaN: number; // jumlah asli
  guruN: number;
};

export type HealthItem = {
  label: string;
  value: string;
  percent: number;
  tone: "green" | "orange" | "red";
};

export type LogItem = {
  id: string;
  initials: string;
  name: string;
  action: string;
  time: string;
  status: "sukses" | "info" | "gagal";
};

export type DashboardData = {
  stats: StatItem[];
  weekly: WeeklyItem[];
  health: HealthItem[];
  logs: LogItem[];
  server: { host: string; latency: string };
  attention: { tanpaSiswa: number; tanpaWali: number };
  updatedAt: string;
};

/* ---------- HELPER ---------- */

const oid = (ms: number) => mongoose.Types.ObjectId.createFromTime(Math.floor(ms / 1000));

const ymd = (d: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(d);

const hari = (d: Date) =>
  new Intl.DateTimeFormat("id-ID", { weekday: "short", timeZone: TZ }).format(d).toUpperCase();

const waktu = (d: Date) =>
  new Intl.DateTimeFormat("id-ID", {
    timeZone: TZ,
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(d);

const num = (n: number) => n.toLocaleString("id-ID");

function trend(total: number, baru: number): string | null {
  const awal = total - baru;
  if (baru <= 0 || awal <= 0) return null;
  return `${Math.round((baru / awal) * 100)}%`;
}

function initials(name: string) {
  return (
    name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0])
      .join("")
      .toUpperCase() || "?"
  );
}

function tone(percent: number): "green" | "orange" | "red" {
  if (percent >= 80) return "red";
  if (percent >= 60) return "orange";
  return "green";
}

async function cpuPercent(): Promise<number> {
  const snap = () =>
    os.cpus().reduce(
      (a, c) => {
        const t = c.times;
        a.idle += t.idle;
        a.total += t.user + t.nice + t.sys + t.idle + t.irq;
        return a;
      },
      { idle: 0, total: 0 }
    );

  const a = snap();
  await new Promise((r) => setTimeout(r, 200));
  const b = snap();
  const total = b.total - a.total;
  const idle = b.idle - a.idle;
  return total > 0 ? Math.round((1 - idle / total) * 100) : 0;
}

type UserRow = { _id: mongoose.Types.ObjectId; name?: string; role?: string };
type KelasRow = {
  _id: mongoose.Types.ObjectId;
  namaKelas?: string;
  waliKelas?: { name?: string } | null;
};

const ROLE_LABEL: Record<string, string> = { GURU: "Guru", MURID: "Siswa" };

/* =========================================================
   FUNGSI UTAMA
========================================================= */

export async function getDashboardData(): Promise<DashboardData> {
  await connectDB();

  const now = Date.now();
  const sejak30 = oid(now - 30 * DAY);

  /* ---------- STATISTIK ---------- */

  const [totalUser, totalGuru, totalSiswa, totalKelas, baruUser, baruGuru, baruSiswa, baruKelas] =
    await Promise.all([
      User.countDocuments({}),
      User.countDocuments({ role: "GURU" }),
      User.countDocuments({ role: "MURID" }),
      Kelas.countDocuments({}),
      User.countDocuments({ _id: { $gte: sejak30 } }),
      User.countDocuments({ role: "GURU", _id: { $gte: sejak30 } }),
      User.countDocuments({ role: "MURID", _id: { $gte: sejak30 } }),
      Kelas.countDocuments({ _id: { $gte: sejak30 } }),
    ]);

  const stats: StatItem[] = [
    { label: "Total User", value: num(totalUser), trend: trend(totalUser, baruUser), up: true, icon: "person", tone: "orange" },
    { label: "Total Guru", value: num(totalGuru), trend: trend(totalGuru, baruGuru), up: true, icon: "school", tone: "slate" },
    { label: "Total Siswa", value: num(totalSiswa), trend: trend(totalSiswa, baruSiswa), up: true, icon: "groups", tone: "blue" },
    { label: "Total Kelas", value: num(totalKelas), trend: trend(totalKelas, baruKelas), up: true, icon: "book", tone: "green" },
  ];

  /* ---------- GRAFIK 7 HARI: pendaftaran guru & siswa ---------- */

  const mulai = new Date(`${ymd(new Date())}T00:00:00+07:00`).getTime() - 6 * DAY;

  const grup = (await User.aggregate([
    { $match: { role: { $in: ["GURU", "MURID"] }, _id: { $gte: oid(mulai) } } },
    {
      $group: {
        _id: {
          day: { $dateToString: { format: "%Y-%m-%d", date: { $toDate: "$_id" }, timezone: TZ } },
          role: "$role",
        },
        n: { $sum: 1 },
      },
    },
  ])) as { _id: { day: string; role: string }; n: number }[];

  const hitung = (day: string, role: string) =>
    grup.find((g) => g._id.day === day && g._id.role === role)?.n ?? 0;

  const hariList = Array.from({ length: 7 }, (_, i) => new Date(mulai + i * DAY));
  const mentah = hariList.map((d) => ({
    day: hari(d),
    siswaN: hitung(ymd(d), "MURID"),
    guruN: hitung(ymd(d), "GURU"),
  }));
  const maks = Math.max(1, ...mentah.flatMap((m) => [m.siswaN, m.guruN]));

  const weekly: WeeklyItem[] = mentah.map((m) => ({
    ...m,
    siswa: Math.round((m.siswaN / maks) * 100),
    guru: Math.round((m.guruN / maks) * 100),
  }));

  /* ---------- KESEHATAN SISTEM ---------- */

  const cpu = await cpuPercent();
  const memTotal = os.totalmem();
  const memUsed = memTotal - os.freemem();
  const memPercent = Math.round((memUsed / memTotal) * 100);
  const gb = (b: number) => (b / 1024 ** 3).toFixed(1);

  let dbItem: HealthItem = { label: "Database Storage", value: "Tidak tersedia", percent: 0, tone: "green" };
  let latency = "-";
  let host = mongoose.connection.host || "-";

  try {
    const db = mongoose.connection.db;
    if (db) {
      const t0 = performance.now();
      await db.admin().ping();
      latency = `${Math.round(performance.now() - t0)}ms`;

      const st = (await db.stats()) as { storageSize?: number; indexSize?: number };
      const usedMb = ((st.storageSize ?? 0) + (st.indexSize ?? 0)) / 1024 ** 2;
      const percent = Math.min(100, Math.round((usedMb / DB_LIMIT_MB) * 100));
      dbItem = {
        label: "Database Storage",
        value: `${usedMb.toFixed(1)} / ${DB_LIMIT_MB} MB`,
        percent,
        tone: tone(percent),
      };
    }
  } catch (error) {
    console.error("Dashboard admin (statistik database):", error);
    host = host || "-";
  }

  const health: HealthItem[] = [
    { label: "CPU Usage", value: `${cpu}%`, percent: cpu, tone: tone(cpu) },
    { label: "Memory Usage", value: `${gb(memUsed)} / ${gb(memTotal)} GB`, percent: memPercent, tone: tone(memPercent) },
    dbItem,
  ];

  /* ---------- LOG: akun & kelas yang baru dibuat ---------- */

  const [kelasBaru, userBaru] = await Promise.all([
    Kelas.find({})
      .sort({ _id: -1 })
      .limit(5)
      .select("namaKelas waliKelas")
      .populate({ path: "waliKelas", select: "name" })
      .lean() as unknown as Promise<KelasRow[]>,
    User.find({}).sort({ _id: -1 }).limit(5).select("name role").lean() as unknown as Promise<UserRow[]>,
  ]);

  const events = [
    ...kelasBaru.map((k) => ({
      id: `k-${String(k._id)}`,
      ts: k._id.getTimestamp(),
      name: "Sistem",
      action: `Kelas baru dibuat: ${k.namaKelas ?? "-"}`,
      status: "sukses" as const,
    })),
    ...userBaru.map((u) => ({
      id: `u-${String(u._id)}`,
      ts: u._id.getTimestamp(),
      name: u.name || "Tanpa nama",
      action: `Akun baru terdaftar (${ROLE_LABEL[u.role ?? ""] ?? u.role ?? "-"})`,
      status: "info" as const,
    })),
  ]
    .sort((a, b) => b.ts.getTime() - a.ts.getTime())
    .slice(0, 5);

  const logs: LogItem[] = events.map((e) => ({
    id: e.id,
    initials: initials(e.name),
    name: e.name,
    action: e.action,
    time: waktu(e.ts),
    status: e.status,
  }));

  /* ---------- PERLU PERHATIAN ---------- */

  const [tanpaSiswa, tanpaWali] = await Promise.all([
    Kelas.countDocuments({ $or: [{ siswa: { $exists: false } }, { siswa: { $size: 0 } }] }),
    Kelas.countDocuments({ waliKelas: null }),
  ]);

  return {
    stats,
    weekly,
    health,
    logs,
    server: { host, latency },
    attention: { tanpaSiswa, tanpaWali },
    updatedAt: new Intl.DateTimeFormat("id-ID", { timeZone: TZ, hour: "2-digit", minute: "2-digit" }).format(new Date()),
  };
}