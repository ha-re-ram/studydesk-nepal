import React, { useMemo, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import type { BudgetItem, ChecklistItem } from '../../types';
import { db, toggleChecklistItem } from '../../db/database';
import { InkCheckbox } from '../InkCheckbox';

interface BudgetSectionProps {
  items: ChecklistItem[];
  budgetItems: BudgetItem[];
  progress: number;
}

export const BudgetSection: React.FC<BudgetSectionProps> = ({
  items,
  budgetItems,
  progress,
}) => {
  const [newItemName, setNewItemName] = useState('');
  const [newItemCost, setNewItemCost] = useState('');

  const groupedChecks = useMemo(() => {
    const map = new Map<string, ChecklistItem[]>();
    for (const item of items) {
      const list = map.get(item.category) ?? [];
      list.push(item);
      map.set(item.category, list);
    }
    return Array.from(map.entries());
  }, [items]);

  const totalEst = budgetItems.reduce((sum, b) => sum + b.unitCost * b.qty, 0);
  const totalPaid = budgetItems
    .filter((b) => b.paid)
    .reduce((sum, b) => sum + b.unitCost * b.qty, 0);
  const remaining = Math.max(0, totalEst - totalPaid);

  const handleTogglePaid = async (b: BudgetItem) => {
    await db.budgetItems.update(b.id, {
      paid: !b.paid,
      updatedAt: new Date().toISOString(),
    });
  };

  const handleUpdateNumber = async (id: string, field: 'unitCost' | 'qty', val: number) => {
    await db.budgetItems.update(id, {
      [field]: Math.max(0, val),
      updatedAt: new Date().toISOString(),
    });
  };

  const handleAddBudget = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemName.trim()) return;
    await db.budgetItems.put({
      id: `b-${Date.now()}`,
      category: 'Custom Expense',
      item: newItemName.trim(),
      unitCost: Number(newItemCost) || 0,
      qty: 1,
      paymentMethod: 'eSewa / Cash',
      paid: false,
      orderIndex: budgetItems.length + 1,
      updatedAt: new Date().toISOString(),
    });
    setNewItemName('');
    setNewItemCost('');
  };

  return (
    <div className="space-y-6 animate-paper-turn">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-serif text-[25px] font-semibold text-[#2B2D2F] leading-tight">
            Budget &amp; Document / Quota Checklist
          </h2>
          <p className="mt-0.5 text-[13px] text-[#66696C]">
            Interactive NPR transition calculator + India/Nepal docs &amp; DAO Madhesi quota steps.
          </p>
        </div>
        <div className="rounded-xl border border-[#E5DFD3] bg-[#FCF9F4] px-3 py-1.5 text-[12px] font-medium text-[#3A6B5C]">
          Docs Complete: <span className="font-mono font-semibold">{progress}%</span>
        </div>
      </div>

      {/* NPR Summary Strip */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-[#E5DFD3] bg-[#FCF9F4] p-3.5">
          <div className="text-[11.5px] text-[#7A756C]">Total Est. Budget</div>
          <div className="mt-0.5 font-mono text-[22px] font-semibold text-[#2B2D2F]">
            NPR {totalEst.toLocaleString()}
          </div>
          <div className="text-[11px] text-[#8A857C]">Recovered ~2–4× in Month 1 salary</div>
        </div>
        <div className="rounded-xl border border-[#C6D8D1] bg-[#E8F0ED]/70 p-3.5">
          <div className="text-[11.5px] text-[#2F584B]">Paid So Far</div>
          <div className="mt-0.5 font-mono text-[22px] font-semibold text-[#3A6B5C]">
            NPR {totalPaid.toLocaleString()}
          </div>
          <div className="text-[11px] text-[#3A6B5C]">
            {totalEst > 0 ? Math.round((totalPaid / totalEst) * 100) : 0}% of total
          </div>
        </div>
        <div className="rounded-xl border border-[#E8C5B8] bg-[#F9EBE6]/65 p-3.5">
          <div className="text-[11.5px] text-[#A65339]">Remaining Balance</div>
          <div className="mt-0.5 font-mono text-[22px] font-semibold text-[#A65339]">
            NPR {remaining.toLocaleString()}
          </div>
          <div className="text-[11px] text-[#A65339]">Plan via eSewa / ConnectIPS</div>
        </div>
      </div>

      {/* Interactive Budget Table */}
      <div className="rounded-2xl border border-[#E5DFD3] bg-[#FCF9F4] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[12.5px]">
            <thead className="border-b border-[#E5DFD3] bg-[#F5F0E8] text-[11px] text-[#66696C]">
              <tr>
                <th className="px-3 py-2.5">Paid</th>
                <th className="px-3 py-2.5">Item / Authority</th>
                <th className="px-3 py-2.5 w-24">Unit (NPR)</th>
                <th className="px-3 py-2.5 w-16">Qty</th>
                <th className="px-3 py-2.5 text-right">Total</th>
                <th className="px-2 py-2.5" />
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECE6DB]">
              {budgetItems.map((b) => (
                <tr key={b.id} className={b.paid ? 'bg-[#F4F2EC]/70 text-[#8A857C]' : ''}>
                  <td className="px-3 py-2">
                    <input
                      type="checkbox"
                      checked={b.paid}
                      onChange={() => void handleTogglePaid(b)}
                      className="h-4 w-4 accent-[#3A6B5C] cursor-pointer"
                      aria-label={`Mark ${b.item} paid`}
                    />
                  </td>
                  <td className="px-3 py-2">
                    <div className={`font-medium ${b.paid ? 'line-through' : 'text-[#2B2D2F]'}`}>
                      {b.item}
                    </div>
                    <div className="text-[11px] text-[#8A857C]">
                      {b.category} • {b.paymentMethod}
                    </div>
                  </td>
                  <td className="px-3 py-2">
                    <input
                      type="number"
                      min="0"
                      value={b.unitCost}
                      onChange={(e) => void handleUpdateNumber(b.id, 'unitCost', Number(e.target.value))}
                      className="w-20 rounded border border-[#DCD5C7] bg-[#FAF7F2] px-1.5 py-0.5 font-mono text-[12px] text-[#2B2D2F]"
                    />
                  </td>
                  <td className="px-3 py-2">
                    <input
                      type="number"
                      min="1"
                      value={b.qty}
                      onChange={(e) => void handleUpdateNumber(b.id, 'qty', Number(e.target.value))}
                      className="w-12 rounded border border-[#DCD5C7] bg-[#FAF7F2] px-1.5 py-0.5 font-mono text-[12px] text-[#2B2D2F]"
                    />
                  </td>
                  <td className="px-3 py-2 text-right font-mono font-semibold">
                    {(b.unitCost * b.qty).toLocaleString()}
                  </td>
                  <td className="px-2 py-2 text-right">
                    <button
                      type="button"
                      onClick={() => void db.budgetItems.delete(b.id)}
                      className="rounded p-1 text-[#8A857C] hover:bg-[#F9EBE6] hover:text-[#A65339] cursor-pointer"
                      aria-label="Remove budget item"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <form
          onSubmit={handleAddBudget}
          className="flex flex-wrap gap-2 border-t border-[#E5DFD3] bg-[#F5F0E8]/70 p-3"
        >
          <input
            value={newItemName}
            onChange={(e) => setNewItemName(e.target.value)}
            placeholder="Add expense (e.g., Bus fare Birgunj → Kathmandu)"
            className="min-w-[190px] flex-1 rounded-lg border border-[#DCD5C7] bg-[#FAF7F2] px-2.5 py-1.5 text-[12.5px] text-[#2B2D2F] outline-none"
          />
          <input
            type="number"
            min="0"
            value={newItemCost}
            onChange={(e) => setNewItemCost(e.target.value)}
            placeholder="NPR"
            className="w-24 rounded-lg border border-[#DCD5C7] bg-[#FAF7F2] px-2.5 py-1.5 font-mono text-[12.5px] text-[#2B2D2F] outline-none"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1 rounded-lg bg-[#3A6B5C] px-3 py-1.5 text-[12px] font-medium text-[#FAF7F2] hover:bg-[#315C4F] cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            Add
          </button>
        </form>
      </div>

      {/* Document & Madhesi Quota Checklists */}
      <div className="space-y-4">
        {groupedChecks.map(([category, groupItems]) => {
          const done = groupItems.filter((i) => i.completed).length;
          return (
            <div key={category} className="rounded-2xl border border-[#E5DFD3] bg-[#FCF9F4] p-4">
              <div className="flex items-center justify-between mb-2.5">
                <h3 className="font-serif text-[17px] font-semibold text-[#2B2D2F]">
                  {category}
                </h3>
                <span className="font-mono text-[12px] font-semibold text-[#3A6B5C]">
                  {done}/{groupItems.length}
                </span>
              </div>
              <div className="space-y-2">
                {groupItems.map((item) => (
                  <InkCheckbox
                    key={item.id}
                    checked={item.completed}
                    onToggle={() => void toggleChecklistItem(item.id)}
                    title={item.title}
                    subtitle={item.subtitle}
                    priority={item.priority}
                  />
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
