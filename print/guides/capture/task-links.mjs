import { fileURLToPath } from "node:url";
import path from "node:path";
const SAMPLES = path.join(path.dirname(fileURLToPath(import.meta.url)), "samples");

export default async function ({ b, step, setInput, finish }) {
  const clickHas = async (part, nth = 0) => {
    const ok = await b.eval(`(() => { const l = [...document.querySelectorAll("button")].filter(x => x.textContent.includes(${JSON.stringify(part)})); if (!l[${nth}]) return false; l[${nth}].click(); return true; })()`);
    if (!ok) throw new Error(`No button containing "${part}". Buttons: ${await b.buttons()}`);
    await b.sleep(500);
  };
  await step("home", "Links");
  await b.click("Links");
  await b.waitText("Links on the website now");
  await step("links list", "Add a new link");
  await b.click("Add a new link");
  await b.waitText("Who is the link for?");
  await setInput("input.text", "Example Band");
  await step("name", "Next");
  await b.click("Next");
  await b.sleep(500);
  if ((await b.text()).includes("This is a new name.")) { await step("new name", "Yes, that's right"); await b.click("Yes, that's right"); }
  await b.waitText("Please choose a picture for this link");
  await step("picture", "Choose a picture");
  await b.files("#file", [path.join(SAMPLES, "link.jpg")]);
  await b.waitText("Tap a kind of page to add it or change it.", 30000);
  await step("pages empty", "~Facebook");
  await clickHas("Facebook");
  await b.waitText("What is the address?");
  await setInput("input.text", "www.facebook.com/examplebandpage");
  await step("address", "Next");
  await b.click("Next");
  await b.waitText("Tap a kind of page to add it or change it.");
  await step("pages with facebook", "These are right");
  await b.click("These are right");
  await b.waitText("Put It On The Website", 30000);
  await step("read back", "Put It On The Website");
  await finish();
  await step("done", "Back to the start");
  // Changing an entry that is already there: the first screen only.
  await b.click("Back to the start");
  await b.click("Links");
  await b.waitText("Links on the website now");
  await b.click("Change this one", 0);
  await b.waitText("Tap a kind of page to add it or change it.");
  await step("change existing", "~Website");
}
