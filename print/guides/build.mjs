// Builds the six illustrated how-to guides (and the desktop icons sheet) as A4 pages in print/guides/.
// The pictures in img/ are real screens from the admin area, taken on a local copy with example pictures
// (see capture/). Each picture has a .json beside it saying where the button to press is.
// Run:  node print/guides/build.mjs     then print/make-pdfs.ps1 to make the PDFs.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const IMG_MM = 84;          // width of each picture on the page
const SRC_W = 820;          // width the screens were captured at
const MAX_SRC_H = 980;      // tallest part of a screen shown; longer screens are cut around the button
const MM = IMG_MM / SRC_W;  // millimetres per captured pixel

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
// **Button words** become bold; everything else is plain text.
const words = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/“(.+?)”/g, "<q>$1</q>");

function picture(name, full) {
  const info = JSON.parse(fs.readFileSync(path.join(HERE, "img", `${name}.json`), "utf8"));
  const H = info.height;
  let top = 0;
  let shown = H;
  if (H > MAX_SRC_H && !full) {
    shown = MAX_SRC_H;
    const y = info.press ? info.press.y : 0;
    top = Math.max(0, Math.min(Math.round(y - 260), H - shown));
  }
  const cutTop = top > 0;
  const cutBottom = top + shown < H;
  let ring = "";
  if (info.press) {
    const p = info.press;
    const pad = 7;
    ring = `<div class="ring" style="left:${((p.x - pad) * MM).toFixed(2)}mm;top:${((p.y - top - pad) * MM).toFixed(2)}mm;width:${((p.w + 2 * pad) * MM).toFixed(2)}mm;height:${((p.h + 2 * pad) * MM).toFixed(2)}mm"></div>`;
  }
  return `<div class="shot${cutTop ? " cut-top" : ""}${cutBottom ? " cut-bottom" : ""}" style="height:${(shown * MM).toFixed(2)}mm"><img src="img/${name}.png" alt="" style="top:${(-top * MM).toFixed(2)}mm">${ring}</div>`;
}

function stepHtml(s, i) {
  const pic = s.img ? picture(s.img, s.full) : "";
  const tips = (s.tips || []).map((t) => `<p class="tip">${words(t)}</p>`).join("");
  return `<section class="step${pic ? "" : " no-pic"}"><div class="say"><div class="num">${i}</div><div><p>${words(s.say)}</p>${tips}</div></div>${pic}</section>`;
}

const page = (title, intro, body) => `<!doctype html>
<html lang="en-IE">
<head>
<meta charset="utf-8">
<title>${esc(title)}</title>
<!-- Made by print/guides/build.mjs. Change that file, not this one. -->
<link rel="stylesheet" href="guide.css">
</head>
<body>
<header>
  <img src="../../site/images/logo.jpg" alt="">
  <div><div class="name">Cork Music Station: changing the website</div><h1>${esc(title)}</h1></div>
</header>
<p class="intro">${words(intro)}</p>
${body}
<footer>
  <p><b>Stuck?</b> Press <span class="help-btn">Get Help</span> at the top right of any screen, and John gets a message. <b>Back</b> on any screen goes back a step and keeps your work.</p>
  <p>Want to try first? Use the <span class="practice">Practice</span> icon. Nothing you do there counts.</p>
</footer>
</body>
</html>
`;

const GUIDES = [
  {
    file: "1-add-gig-poster", title: "Add Gig Poster",
    intro: "Put a gig poster on the Gig Guide page. You can use a photo of the poster or a PDF. It comes off the website by itself the day after the last gig.",
    steps: [
      { img: "poster-01", say: "Open the **Cork Music Station** icon on the desktop. Press **Add Gig Poster**." },
      { img: "poster-02", say: "Press **Add a new poster**.", tips: ["Below it are the posters on the website now. Ones whose gig has passed are already hidden from visitors."] },
      { img: "poster-03", say: "Press **Choose a picture**. A window opens: find the poster, click it once, then press **Open**.", tips: ["A PDF with more than one page asks which page is the poster: press that page."] },
      { img: "poster-04", say: "If the poster is on its side, press **Turn left** or **Turn right** until it is the right way up. Then press **Yes, it's the right way up**." },
      { img: "poster-05", say: "Click the little calendar at the right of the box and pick the day of the **last gig** on the poster. Press **Next**.", tips: ["If the poster isn't for a particular date, press **This poster has no end date** instead. It then stays up until you take it down."] },
      { img: "poster-06", say: "Read the sentence in the box. If it is right, press the green **Put It On The Website**.", tips: ["If it says “You've already put this one up”, the same poster is on the website. If they really are different posters, press **They're different, keep it**."] },
      { img: "poster-07", say: "Wait until it says “It's on the website.” This can take a minute or two. Then press **Back to the start**." },
    ],
    extra: {
      title: "Taking a poster down",
      intro: "A poster comes down by itself after its last gig. To take one down sooner:",
      steps: [
        { img: "poster-08", say: "Press **Add Gig Poster**. Under the poster you want to take down, press **Take this one down**." },
        { img: "poster-09", say: "Check it is the right poster, then press **Put It On The Website**. To put it back, use **Undo**." },
      ],
    },
  },
  {
    file: "2-add-photos", title: "Add Photos",
    intro: "Add photos from an event to the Photo Gallery, up to 60 at a time. You can add them to an event that is already there, or start a new one. (The photos in these pictures are examples.)",
    steps: [
      { img: "photos-01", say: "Open the **Cork Music Station** icon. Press **Add Photos**." },
      { img: "photos-02", say: "If the event is already in the list, press its name and skip to step 7. For a new event, press **New event**." },
      { img: "photos-03", say: "Type the name of the event, then press **Next**." },
      { img: "photos-04", say: "If it asks “Did you mean…”, press the right spelling. If what you typed is right, press it under **No, keep what I typed**.", tips: ["A name it has never seen asks you to check the spelling once more. John is told about new names."] },
      { img: "photos-05", say: "Type where it was, then press **Next**." },
      { img: "photos-06", say: "Choose the month and year it was on, then press **Next**." },
      { img: "photos-07", say: "Press **Choose the photos**. In the window that opens, hold down the **Ctrl** key and click each photo you want, then press **Open**.", tips: ["To choose every photo in that folder, click one, then press **Ctrl** and **A** together.", "More than 60? It takes the first 60. Add the rest afterwards, choosing the same event."] },
      { img: "photos-08", full: true, say: "Your photos appear. Press **Remove** under any you don't want. Press **Use as cover** on the one that should show first. Then press **These are right**.", tips: ["Photos already on the website are set aside so they aren't added twice."] },
      { img: "photos-09", say: "Read the sentence. If it is right, press the green **Put It On The Website**. The photos are sent one by one, so a big batch takes a few minutes. Leave the window open." },
      { img: "photos-10", say: "Wait until it says “It's on the website.” Then press **Back to the start**." },
    ],
    extra: {
      title: "Taking photos down",
      intro: "Press **Add Photos**, then **Take down photos**, then the event. Under a photo, press **Take this one down**, or press **Take down the whole event** at the bottom. Check the sentence, then press **Put It On The Website**. **Undo** puts them back.",
      steps: [],
    },
  },
  {
    file: "3-change-schedule", title: "Change Schedule",
    intro: "Change a show's time, take a show off, or add a show. Each change can be for just this week, for one other date, or for every week.",
    steps: [
      { img: "schedule-01", say: "Open the **Cork Music Station** icon. Press **Change Schedule**." },
      { img: "schedule-02", say: "Each day lists its shows in time order. Press the show you want to change.", tips: ["To add a show instead, see “Adding a show” below."] },
      { img: "schedule-03", say: "Press **A different time**, or **No show this time** if the show is off." },
      { img: "schedule-04", say: "Choose how long the change is for: **Just this week**, **Just one other date** (you then pick the date), or **Every week**.", tips: ["Changes for one date go back to normal by themselves afterwards."] },
      { img: "schedule-05", say: "Pick the new start time and finish time from the two lists, then press **Next**.", tips: ["If the time clashes with another show, it says so and offers the nearest free time. Press **Use that time**, or pick another.", "For a show with no fixed finish, choose **Late, no fixed time** at the bottom of the finish list."] },
      { img: "schedule-06", say: "Read the sentence. If it is right, press the green **Put It On The Website**." },
      { img: "schedule-07", say: "Wait until it says “It's on the website.” Then press **Back to the start**." },
    ],
    extra: {
      title: "Adding a show",
      intro: "",
      steps: [
        { img: "schedule-09", say: "Press **Change Schedule**. Under the day, press **Add a new show on** that day." },
        { img: "schedule-10", say: "Type the presenter's name and press **Next**. Spelling is checked the same way as event names.", tips: ["A presenter who isn't on the schedule yet needs a photo: press **Choose a picture** when it asks."] },
        { img: "schedule-11", say: "Press **Yes** if the show is a repeat, otherwise **No**. Then choose how long, and the times, as in steps 4 and 5 above." },
        { img: "schedule-12", say: "Read the sentence, then press **Put It On The Website**." },
      ],
    },
  },
  {
    file: "4-home-page-photos", title: "Home Page Photos",
    intro: "Choose the photos that take turns at the top of the home page. They come from the Photo Gallery. At least 3 must stay.",
    steps: [
      { img: "home-01", say: "Open the **Cork Music Station** icon. Press **Home Page Photos**." },
      { img: "home-02", say: "These are the photos on the home page now. To take one off, press **Remove** under it. To add one, press **Add a photo from an event** at the bottom." },
      { img: "home-03", say: "Press the event the photo is from." },
      { img: "home-04", say: "Press each photo you want to add. It shows **Added**. When you're finished, press **Back**, and **Back** again, to see the new list." },
      { img: "home-05", say: "When the list is right, press **These are right** at the bottom." },
      { img: "home-06", say: "Read the sentence. If it is right, press the green **Put It On The Website** at the bottom." },
      { img: "home-07", say: "Wait until it says “It's on the website.” Then press **Back to the start**." },
    ],
  },
  {
    file: "5-links", title: "Links",
    intro: "Add, change or take down an entry on the Links page. Each entry has a name, a picture, and one or more pages: a website, Facebook, YouTube, Instagram, TikTok or Spotify. (“Example Band” is an example.)",
    steps: [
      { img: "links-01", say: "Open the **Cork Music Station** icon. Press **Links**." },
      { img: "links-02", say: "Press **Add a new link**.", tips: ["To change or take down an entry, see the end of this guide."] },
      { img: "links-03", say: "Type the name of the person or band, then press **Next**." },
      { img: "links-04", say: "If it is a new name, check the spelling and press **Yes, that's right**." },
      { img: "links-05", say: "Press **Choose a picture**, find the picture, click it once and press **Open**." },
      { img: "links-06", say: "Press the kind of page you want to add, such as **Facebook**." },
      { img: "links-07", say: "Type or paste the address, then press **Next**.", tips: ["Easiest: open their page in your web browser, click the address bar at the top, press **Ctrl** and **C** to copy, then click this box and press **Ctrl** and **V** to paste."] },
      { img: "links-08", say: "The address now shows under its kind. Add any other pages the same way. Then press **These are right**." },
      { img: "links-09", say: "Read the sentence. If it is right, press the green **Put It On The Website**." },
      { img: "links-10", say: "Wait until it says “It's on the website.” Then press **Back to the start**." },
    ],
    extra: {
      title: "Changing or taking down an entry",
      intro: "Press **Links**. Under the entry, press **Change this one**, or **Take this one down**.",
      steps: [
        { img: "links-11", say: "To change an address, press its kind and type the new one. To remove a page, press its kind, then **Remove this page**. **Change the name** and **Change the picture** are further down. Then press **These are right**, check the sentence and press **Put It On The Website**." },
      ],
    },
  },
  {
    file: "6-undo", title: "Undo",
    intro: "Take back a recent change: a poster, photos, a schedule change, home page photos or a link. The newest changes are at the top, and the last 20 are listed.",
    steps: [
      { img: "undo-01", say: "Open the **Cork Music Station** icon. Press **Undo**." },
      { img: "undo-02", say: "Find the change you want to take back, and press **Take this back** under it.", tips: ["If it says “Ask John about this one”, something newer has changed the same thing, so it can't be taken back here. Press **Get Help**."] },
      { img: "undo-03", say: "Read the sentence. If it is the right change, press the green **Put It On The Website**." },
      { img: "undo-04", say: "Wait until it says “It's on the website.” Then press **Back to the start**.", tips: ["Took back the wrong thing? The Undo itself is now at the top of the list, and can be taken back too."] },
    ],
  },
];

for (const g of GUIDES) {
  let body = `<div class="steps">${g.steps.map((s, i) => stepHtml(s, i + 1)).join("\n")}</div>`;
  if (g.extra) {
    body += `<h2>${esc(g.extra.title)}</h2>`;
    if (g.extra.intro) body += `<p class="intro">${words(g.extra.intro)}</p>`;
    if (g.extra.steps.length) body += `<div class="steps">${g.extra.steps.map((s, i) => stepHtml(s, i + 1)).join("\n")}</div>`;
  }
  fs.writeFileSync(path.join(HERE, `${g.file}.html`), page(g.title, g.intro, body));
  console.log(`${g.file}.html`);
}

// The desktop icons sheet.
const icons = `<div class="steps">
${stepHtml({ say: "There are two icons. **Cork Music Station** (wine red) changes the real website. **Cork Music Station Practice** (yellow) is for trying things out: a yellow bar says Practice Mode, and nothing done there counts." }, 1)}
<section class="icons"><figure><img src="../icons/live-256.png" alt=""><figcaption>Cork Music Station<br><span>https://corkmusicstation.com/admin/</span></figcaption></figure><figure><img src="../icons/practice-256.png" alt=""><figcaption>Cork Music Station Practice<br><span>https://practice.cork-music-station.pages.dev/admin/</span></figcaption></figure></section>
${stepHtml({ say: "**The quick way:** copy the two icons from the “Cork Music Station” folder onto the desktop. Drag each one onto the desktop while holding the **Ctrl** key, or right-click it, press **Copy**, then right-click the desktop and press **Paste**." }, 2)}
${stepHtml({ say: "**To make one from scratch:** right-click an empty part of the desktop, choose **New**, then **Shortcut**. Type the address shown above and press **Next**. Type the name shown above and press **Finish**." }, 3)}
${stepHtml({ say: "**To give it the picture:** right-click the icon, choose **Properties**, then **Change Icon**. Press **Browse**, open the folder, choose “Cork Music Station.ico” (or the Practice one), and press **OK** twice.", tips: ["On another computer, copy the folder across first, so the icon pictures come with it."] }, 4)}
${stepHtml({ say: "Open each icon once and sign in with the Google account on the allow-list. The sign-in lasts a month, then it asks again. Sign in to both: they are separate." }, 5)}
</div>`;
fs.writeFileSync(path.join(HERE, "0-desktop-icons.html"), page("Setting up the desktop icons", "Each icon opens the updating app in the computer's usual web browser.", icons));
console.log("0-desktop-icons.html");
