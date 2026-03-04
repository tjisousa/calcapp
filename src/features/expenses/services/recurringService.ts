import type { Expense } from "../types/expense";

export function getNextOccurrence(
  date: string,
  frequency: "weekly" | "monthly" | "yearly",
): string {
  const [y, m, day] = date.split("-").map(Number) as [number, number, number];
  const d = new Date(Date.UTC(y, m - 1, day));
  switch (frequency) {
    case "weekly":
      d.setUTCDate(d.getUTCDate() + 7);
      break;
    case "monthly":
      d.setUTCMonth(d.getUTCMonth() + 1);
      break;
    case "yearly":
      d.setUTCFullYear(d.getUTCFullYear() + 1);
      break;
  }
  return d.toISOString().slice(0, 10);
}

export function generateRecurringInstances(
  expenses: Expense[],
  today: string,
): Expense[] {
  const templates = expenses.filter(
    (e) => e.recurring && !e.recurring.isGenerated,
  );
  const existingGenerated = new Set(
    expenses
      .filter((e) => e.recurring?.isGenerated)
      .map((e) => `${e.recurring!.templateId}-${e.date}`),
  );

  const generated: Expense[] = [];

  for (const template of templates) {
    const config = template.recurring!;
    let currentDate = config.startDate;

    while (currentDate <= today) {
      if (config.endDate && currentDate > config.endDate) break;

      const key = `${template.id}-${currentDate}`;
      // Skip the template's own date and already-generated instances
      if (currentDate !== template.date && !existingGenerated.has(key)) {
        generated.push({
          ...template,
          id: crypto.randomUUID(),
          date: currentDate,
          recurring: {
            ...config,
            isGenerated: true,
            templateId: template.id,
          },
          createdAt: new Date().toISOString(),
        });
      }
      currentDate = getNextOccurrence(currentDate, config.frequency);
    }
  }

  return generated;
}
