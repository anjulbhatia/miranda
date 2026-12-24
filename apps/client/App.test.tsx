import { expect, open, test } from "nsh/test";

test("today: seeded plan, quick-add a task, check it off", async () => {
  const app = await open("./App.tsx");
  await app.waitFor("To do");
  expect(app.texts()).toContain("Review the draft plan");
  expect(app.texts()).toContain("Water the plants");

  await app.type("id:today-quick", "Call the dentist back");
  await app.press("label:Add task");
  await app.waitUntil(() => app.texts().join(" ").includes("Call the dentist back"));

  await app.press("label:Toggle Call the dentist back");
  expect(app.texts()).toContain("Done today");
});

test("journal: write today's page with a mood", async () => {
  const app = await open("./App.tsx");
  await app.waitFor("To do");
  await app.press("label:Journal");
  await app.waitFor("Previous pages");

  await app.type("id:journal-today-input", "A quiet, useful day.");
  await app.press("label:Mood Good");
  await app.press("Save entry");
  expect(app.texts().join(" ")).toContain("Saved to today");
});

test("stats: donut, line and bar sections render", async () => {
  const app = await open("./App.tsx");
  await app.waitFor("To do");
  await app.press("label:Stats");
  await app.waitFor("Where time goes");
  expect(app.texts()).toContain("Last 14 days");
  expect(app.texts()).toContain("Your week shape");
  expect(app.texts()).toContain("Completion");
});
