export default async function ({ b, step, setInput, finish }) {
  const clickHas = async (part, nth = 0) => {
    const ok = await b.eval(`(() => { const l = [...document.querySelectorAll("button")].filter(x => x.textContent.includes(${JSON.stringify(part)})); if (!l[${nth}]) return false; l[${nth}].click(); return true; })()`);
    if (!ok) throw new Error(`No button containing "${part}". Buttons: ${await b.buttons()}`);
    await b.sleep(500);
  };
  const choose = async (nth, value) => b.eval(`(() => { const s = document.querySelectorAll("select")[${nth}]; s.value = ${JSON.stringify(String(value))}; s.dispatchEvent(new Event("change", { bubbles: true })); return s.options[s.selectedIndex].text; })()`);

  // A. A different time, just this week.
  await step("home", "Change Schedule");
  await b.click("Change Schedule");
  await b.waitText("Tap a show, or add a new one.");
  await step("schedule list", "~Tim Coughlan");
  await clickHas("Tim Coughlan");
  await b.waitText("What would you like to change?");
  await step("what changes", "A different time");
  await b.click("A different time");
  await b.waitText("Just this week, or every week?");
  await step("how long", "Just this week");
  await b.click("Just this week");
  await b.waitText("It starts at");
  console.log("start was:", await b.eval(`document.querySelectorAll("select")[0].selectedOptions[0].text`));
  console.log("start now:", await choose(0, 1170));
  console.log("end now:", await choose(1, 1290));
  await step("times", "Next");
  await b.click("Next");
  await b.waitText("Put It On The Website", 20000);
  await step("move read back", "Put It On The Website");
  await finish();
  await step("move done", "Back to the start");

  // B. No show this time: the read-back only.
  await b.click("Back to the start");
  await b.click("Change Schedule");
  await b.waitText("Tap a show, or add a new one.");
  await clickHas("Jimmy Reidy");
  await b.waitText("What would you like to change?");
  await b.click("No show this time");
  await b.waitText("Just this week, or every week?");
  await b.click("Just this week");
  await b.waitText("Put It On The Website", 20000);
  await step("no show read back", "Put It On The Website");

  // C. Add a new show on Monday, with a presenter already on the schedule.
  await b.click("Back");
  await b.waitText("Tap a show, or add a new one.");
  await step("schedule list for add", "~Add a new show on Monday");
  await clickHas("Add a new show on Monday");
  await b.waitText("Who is presenting?");
  await setInput("input.text", "Tim Coughlan");
  await step("presenter", "Next");
  await b.click("Next");
  await b.waitText("Is this a repeat?");
  await step("repeat", "No");
  await b.click("No");
  await b.waitText("Just this week, or every week?");
  await b.click("Just this week");
  await b.waitText("It starts at");
  await choose(0, 720);
  await choose(1, 840);
  await b.click("Next");
  await b.waitText("Put It On The Website", 20000);
  await step("add read back", "Put It On The Website");
}
