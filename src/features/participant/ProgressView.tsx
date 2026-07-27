"use client";

import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card, CardTitle } from "@/components/ui/Card";
import { EDUCATION_MODULES } from "@/providers/data/content";
import { useStore } from "@/lib/store";

export function ProgressView() {
  const { store } = useStore();
  const checkins = store.listCheckins();
  const progress = store.listOwnEducationProgress();

  const trend = checkins.map((c) => ({
    day: new Date(c.date).toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
    }),
    activityMinutes: c.analysis.durationMinutes ?? 0,
    mealsLogged: c.analysis.mealItems.length,
  }));

  const activeDays = checkins.filter(
    (c) => (c.analysis.durationMinutes ?? 0) > 0,
  ).length;
  const completedModules = progress.filter((p) => p.completed).length;

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-semibold text-navy-900">Your progress</h1>
        <p className="text-sm text-navy-500">
          Built entirely from your own confirmed check-ins.
        </p>
      </div>

      <div className="grid grid-cols-3 gap-3 text-center">
        <Card className="p-3">
          <p className="text-2xl font-bold text-navy-900">{checkins.length}</p>
          <p className="text-[11px] text-navy-500">Check-ins</p>
        </Card>
        <Card className="p-3">
          <p className="text-2xl font-bold text-navy-900">{activeDays}</p>
          <p className="text-[11px] text-navy-500">Days with movement</p>
        </Card>
        <Card className="p-3">
          <p className="text-2xl font-bold text-navy-900">
            {completedModules}/{EDUCATION_MODULES.length}
          </p>
          <p className="text-[11px] text-navy-500">Modules done</p>
        </Card>
      </div>

      <Card>
        <CardTitle>Activity and meals over time</CardTitle>
        {trend.length === 0 ? (
          <p className="mt-2 text-sm text-navy-500">
            Your first check-in starts this chart.
          </p>
        ) : (
          <>
            <div className="mt-3 h-52">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={trend} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#dbe7f2" />
                  <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Line
                    type="monotone"
                    dataKey="activityMinutes"
                    name="Activity (min)"
                    stroke="#237a72"
                    strokeWidth={2}
                    dot={{ r: 3 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="mealsLogged"
                    name="Meal items"
                    stroke="#2e5278"
                    strokeWidth={2}
                    strokeDasharray="5 3"
                    dot={{ r: 3 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <p className="mt-2 text-xs text-navy-500">
              Solid teal line: minutes of activity per check-in. Dashed navy
              line: number of meal items you logged. {activeDays} of{" "}
              {checkins.length} check-ins included movement.
            </p>
          </>
        )}
      </Card>
    </div>
  );
}
