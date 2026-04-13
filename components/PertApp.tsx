"use client";

import { useState, useMemo } from "react";
import { Card, CardContent } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Trash2, Plus } from "lucide-react";

type Task = {
  id: string;
  name: string;
  o: number;
  m: number;
  p: number;
  expected: number;
  stdDev: number;
  predecessor: string | null;
};

export default function PertApp() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [excludedTaskIds, setExcludedTaskIds] = useState<Set<string>>(new Set());
  const [form, setForm] = useState({
    id: "",
    name: "",
    o: "",
    m: "",
    p: "",
    predecessor: "",
  });

  const addTask = () => {
    if (!form.id || !form.name) return;

    const o = Number(form.o);
    const m = Number(form.m);
    const p = Number(form.p);
    if ([o, m, p].some(isNaN)) return;

    const expected = (o + 4 * m + p) / 6;
    const stdDev = (p - o) / 6;

    setTasks((prev) => [
      ...prev,
      {
        id: form.id,
        name: form.name,
        o,
        m,
        p,
        expected,
        stdDev,
        predecessor: form.predecessor || null,
      },
    ]);

    setForm({ id: "", name: "", o: "", m: "", p: "", predecessor: "" });
  };

  const deleteTaskCompletely = (id: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
    setExcludedTaskIds((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
  };

  const excludeFromCalculation = (id: string) => {
    setExcludedTaskIds((prev) => new Set(prev).add(id));
  };

  const includeInCalculation = (id: string) => {
    setExcludedTaskIds((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
  };

  const { totalExpectedTime, includedTasks } = useMemo(() => {
    const map = new Map(tasks.map((t) => [t.id, t]));
    const visited = new Set<string>();
    const included: Task[] = [];
    let total = 0;

    function visit(task?: Task) {
      if (!task || visited.has(task.id)) return;
      if (excludedTaskIds.has(task.id)) return;

      if (task.predecessor) {
        visit(map.get(task.predecessor));
      }

      visited.add(task.id);
      included.push(task);
      total += task.expected;
    }

    tasks.forEach(visit);

    return { totalExpectedTime: total, includedTasks: included };
  }, [tasks, excludedTaskIds]);

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6 text-black">
      <h1 className="text-2xl font-bold">PERT Estimation Tool</h1>

      {/* Task Entry */}
      <Card className="bg-white">
        <CardContent className="grid grid-cols-1 md:grid-cols-7 gap-4 p-6">
          <div>
            <Label>Task ID</Label>
            <Input value={form.id} onChange={(e) => setForm({ ...form, id: e.target.value })} />
          </div>
          <div>
            <Label>Task Name</Label>
            <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div>
            <Label>Optimistic (O)</Label>
            <Input type="number" value={form.o} onChange={(e) => setForm({ ...form, o: e.target.value })} />
          </div>
          <div>
            <Label>Most Likely (M)</Label>
            <Input type="number" value={form.m} onChange={(e) => setForm({ ...form, m: e.target.value })} />
          </div>
          <div>
            <Label>Pessimistic (P)</Label>
            <Input type="number" value={form.p} onChange={(e) => setForm({ ...form, p: e.target.value })} />
          </div>
          <div>
            <Label>Predecessor ID</Label>
            <Input value={form.predecessor} onChange={(e) => setForm({ ...form, predecessor: e.target.value })} />
          </div>
          <div className="flex items-end">
            <Button onClick={addTask} className="w-full">
              <Plus className="w-4 h-4 mr-2" /> Add Task
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Task Table */}
      <Card className="bg-white">
        <CardContent className="p-6 overflow-x-auto">
          <table className="w-full border text-sm">
            <thead className="bg-gray-100">
              <tr>
                <th className="p-2">ID</th>
                <th className="p-2">Name</th>
                <th className="p-2">Expected</th>
                <th className="p-2"></th>
              </tr>
            </thead>
            <tbody>
              {tasks.map((t) => (
                <tr key={t.id} className="border-t">
                  <td className="p-2">{t.id}</td>
                  <td className="p-2">{t.name}</td>
                  <td className="p-2 text-right">{t.expected.toFixed(2)}</td>
                  <td className="p-2 text-right">
                    <Button variant="ghost" onClick={() => deleteTaskCompletely(t.id)}>
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>

      {/* Total + Expanded Breakdown */}
      <Card className="bg-white">
        <CardContent className="p-6 space-y-4">
          <div className="text-lg font-semibold">Total Expected Project Time</div>
          <div className="text-2xl">{totalExpectedTime.toFixed(2)}</div>

          <table className="w-full border text-sm">
            <thead className="bg-gray-100">
              <tr>
                <th className="p-2 text-left">ID</th>
                <th className="p-2 text-left">Name</th>
                <th className="p-2 text-right">Expected</th>
                <th className="p-2"></th>
              </tr>
            </thead>
            <tbody>
              {includedTasks.map((t) => (
                <tr key={t.id} className="border-t">
                  <td className="p-2">{t.id}</td>
                  <td className="p-2">{t.name}</td>
                  <td className="p-2 text-right">{t.expected.toFixed(2)}</td>
                  <td className="p-2 text-right">
                    <Button variant="ghost" className="text-red-600" onClick={() => excludeFromCalculation(t.id)}>
                      Remove
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>

      {excludedTaskIds.size > 0 && (
        <Card className="bg-white">
          <CardContent className="p-6">
            <div className="text-sm font-medium mb-2">Excluded from Calculation</div>
            {[...excludedTaskIds].map((id) => (
              <div key={id} className="flex justify-between text-sm">
                <span>{id}</span>
                <Button variant="ghost" className="text-blue-600" onClick={() => includeInCalculation(id)}>
                  Add Back
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}