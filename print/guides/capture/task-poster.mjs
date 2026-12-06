import { fileURLToPath } from "node:url";
import path from "node:path";
const SAMPLES = path.join(path.dirname(fileURLToPath(import.meta.url)), "samples");

export default async function ({ b, step, setInput, finish, plusDays }) {
  await step("home", "Add Gig Poster");
  await b.click("Add Gig Poster");
  await b.waitText("Add a new poster");
  await step("poster list", "Add a new poster");
  await b.click("Add a new poster");
  await b.waitText("Choose a photo or a PDF");
  await step("choose", "Choose a picture");
  await b.files("#file", [path.join(SAMPLES, "poster.jpg")]);
  await b.waitText("Is it the right way up?");
  await step("right way up", "Yes, it's the right way up");
  await b.click("Yes, it's the right way up");
  await b.waitText("When is the last gig on this poster?");
  await setInput("input[type=date]", plusDays(20));
  await step("date", "Next");
  await b.click("Next");
  await b.waitText("Put It On The Website", 30000);
  await step("read back", "Put It On The Website");
  await finish();
  await step("done", "Back to the start");
  // Taking a poster down: the read-back only, nothing is changed.
  await b.click("Back to the start");
  await b.click("Add Gig Poster");
  await b.waitText("Posters on the website now");
  await step("poster list for take down", ["Take this one down", 1]);
  await b.click("Take this one down", 1);
  await b.waitText("This takes this poster off the website.");
  await step("take down read back", "Put It On The Website");
}
