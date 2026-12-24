import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AuditTrailPage() {
  const logs = await prisma.auditLog.findMany({ orderBy: { createdAt: "desc" }, take: 100 });
  return (
    <main className="mx-auto max-w-6xl px-6 py-8">
      <header className="mb-6">
        <h1 className="text-2xl font-semibold text-[var(--text-primary)]">Audit Trail</h1>
        <p className="mt-1 text-sm text-slate-600">Latest 100 recorded admin and messaging actions across EcoCollect.</p>
      </header>
      <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
        <table className="w-full border-collapse text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-600">
            <tr>
              <th className="px-4 py-3">Timestamp</th>
              <th className="px-4 py-3">Actor</th>
              <th className="px-4 py-3">Action</th>
              <th className="px-4 py-3">Target</th>
              <th className="px-4 py-3">Summary</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {logs.length === 0 ? (
              <tr><td colSpan={5} className="px-4 py-8 text-center text-slate-500">No audit events recorded yet.</td></tr>
            ) : (
              logs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-50">
                  <td className="whitespace-nowrap px-4 py-3 text-slate-600">{log.createdAt.toISOString().replace("T", " ").slice(0, 19)} UTC</td>
                  <td className="px-4 py-3 text-slate-800">{log.actorEmail}</td>
                  <td className="whitespace-nowrap px-4 py-3 font-medium text-[var(--accent-primary)]">{log.action}</td>
                  <td className="whitespace-nowrap px-4 py-3 text-slate-600">{log.entityType} #{log.entityId}</td>
                  <td className="px-4 py-3 text-slate-700">{log.summary}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </main>
  );
}
