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

    setTasks([
      ...tasks,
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

  const totalExpectedTime = useMemo(() => {
    const map = new Map(tasks.map((t) => [t.id, t]));
    const visited = new Set<string>();
    let total = 0;

    function visit(task?: Task) {
      if (!task || visited.has(task.id)) return;
      if (task.predecessor) {
        visit(map.get(task.predecessor));
      }
      visited.add(task.id);
      total += task.expected;
    }

    tasks.forEach(visit);
    return total;
  }, [tasks]);

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6 text-black">
      <h1 className="text-2xl font-bold">PERT Estimation Tool</h1>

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
            <Label>Predecessor</Label>
            <Input value={form.predecessor} onChange={(e) => setForm({ ...form, predecessor: e.target.value })} />
          </div>
          <div className="flex items-end">
            <Button onClick={addTask} className="w-full">
              <Plus className="w-4 h-4 mr-2" /> Add
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card className="bg-white">
        <CardContent className="p-6">
          <div className="text-lg font-semibold">Total Expected Project Time</div>
          <div className="text-2xl mt-2">{totalExpectedTime.toFixed(2)}</div>
        </CardContent>
      </Card>
    </div>
  );
}