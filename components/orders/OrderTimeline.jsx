import { CheckCircle2, Clock, XCircle, Ban } from "lucide-react";

const STEP_ICONS = {
  pending: Clock,
  accepted: CheckCircle2,
  rejected: XCircle,
  cancelled: Ban,
};

export function OrderTimeline({ history = [] }) {
  if (!history || history.length === 0) return null;

  return (
    <div className="space-y-3 border-t border-border pt-3">
      <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
        Order Status Timeline
      </p>
      <div className="space-y-2.5">
        {history.map((entry, idx) => {
          const Icon = STEP_ICONS[entry.status] || Clock;
          return (
            <div key={idx} className="flex items-start gap-2.5 text-xs">
              <Icon className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold capitalize">{entry.status}</span>
                  <span className="text-muted-foreground">
                    {entry.timestamp
                      ? new Date(entry.timestamp).toLocaleString()
                      : ""}
                  </span>
                </div>
                {entry.note && (
                  <p className="text-muted-foreground">{entry.note}</p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
