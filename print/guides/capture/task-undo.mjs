// Two earlier changes are made first, with no pictures taken, so the Undo list has something in it.
export default async function ({ b, step, finish }) {
  const clickHas = async (part) => { await b.eval(`[...document.querySelectorAll("button")].find(x => x.textContent.includes(${JSON.stringify(part)})).click()`); await b.sleep(500); };
  await b.click("Change Schedule");
  await b.waitText("Tap a show, or add a new one.");
  await clickHas("Jimmy Reidy");
  await b.click("No show this time");
  await b.click("Just this week");
  await b.waitText("Put It On The Website", 20000);
  await finish();
  await b.click("Back to the start");
  await b.click("Home Page Photos");
  await b.waitText("These photos take turns on the home page.");
  await b.click("Remove", 0);
  await b.waitText("These photos take turns on the home page.");
  await b.click("These are right");
  await b.waitText("Put It On The Website", 20000);
  await finish();
  await b.click("Back to the start");

  await step("home", "Undo");
  await b.click("Undo");
  await b.waitText("Tap the change you want to take back.");
  await step("undo list", "Take this back");
  await b.click("Take this back", 0);
  await b.waitText("This will take back the change below.");
  await step("undo read back", "Put It On The Website");
  await finish();
  await step("done", "Back to the start");
}
