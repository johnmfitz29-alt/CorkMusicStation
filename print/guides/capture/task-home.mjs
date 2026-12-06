export default async function ({ b, step, finish }) {
  await step("home", "Home Page Photos");
  await b.click("Home Page Photos");
  await b.waitText("These photos take turns on the home page.");
  await step("home photos", "Add a photo from an event");
  await b.click("Add a photo from an event");
  await b.waitText("Which event?");
  await step("which event", "Cork Music Station Fundraiser For Bumbleance 2020.");
  // The second album in the list, and its first photo not already on the home page.
  await b.eval(`[...document.querySelectorAll("main .stack button")][1].click()`);
  await b.waitText("Tap a photo to add it.");
  await b.eval(`[...document.querySelectorAll("main .grid button")].find(x => !x.disabled).click()`);
  await b.sleep(500);
  await step("photo added", "Back");
  await b.click("Back");
  await b.waitText("Which event?");
  await b.click("Back");
  await b.waitText("These photos take turns on the home page.");
  await b.click("Remove", 0);
  await b.waitText("These photos take turns on the home page.");
  await step("after remove", "These are right");
  await b.click("These are right");
  await b.waitText("Put It On The Website", 20000);
  await step("read back", "Put It On The Website");
  await finish();
  await step("done", "Back to the start");
}
