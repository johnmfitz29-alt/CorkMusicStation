import { fileURLToPath } from "node:url";
import path from "node:path";
const SAMPLES = path.join(path.dirname(fileURLToPath(import.meta.url)), "samples");

export default async function ({ b, step, setInput, setSelect, finish }) {
  async function typeName(value) {
    await setInput("input.text", value);
    await b.click("Next");
    await b.sleep(500);
  }
  await step("home", "Add Photos");
  await b.click("Add Photos");
  await b.waitText("Which event are these photos from?");
  await step("event list", "New event");
  await b.click("New event");
  await b.waitText("What is the event called?");
  await setInput("input.text", "Paddy O Brien");
  await step("event name typed", "Next");
  await b.click("Next");
  await b.waitText("Did you mean");
  await step("did you mean", "Paddy O'Brien");
  await b.click("Paddy O'Brien");
  await b.waitText("Where was it?");
  await setInput("input.text", "Hazel Tree Mallow");
  await step("venue typed", "Next");
  await b.click("Next");
  await b.sleep(500);
  const t = await b.text();
  if (t.includes("Did you mean")) { await step("venue did you mean"); await b.click("Hazel Tree Mallow"); }
  if ((await b.text()).includes("This is a new name.")) { await step("venue new name"); await b.click("Yes, that's right"); }
  await b.waitText("When was it?");
  await setSelect(0, "October");
  await step("when", "Next");
  await b.click("Next");
  await b.waitText("You can choose up to 60 at a time.");
  await step("choose photos", "Choose the photos");
  await b.files("#file", [1, 2, 3, 4].map((i) => path.join(SAMPLES, `photo${i}.jpg`)));
  await b.waitText("Here are your photos", 60000);
  await b.click("Use as cover", 1);
  await b.waitText("This is the cover");
  await step("cover chosen", "These are right");
  await b.click("These are right");
  await b.waitText("Put It On The Website", 30000);
  await step("read back", "Put It On The Website");
  await finish();
  await step("done", "Back to the start");
}
