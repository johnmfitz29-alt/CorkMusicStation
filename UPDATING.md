# Updating the Cork Music Station website

## Most changes: the updating app

Gig posters, gallery photos, the schedule, the home page photos and the Links page are changed in the updating app at **https://corkmusicstation.com/admin/**. It has six buttons (Add Gig Poster, Add Photos, Change Schedule, Home Page Photos, Links, Undo) plus Get Help, and only the people on the allow-list in Cloudflare can sign in. Every change can be undone there, and you get an email about each one.

- **Practice copy:** https://practice.cork-music-station.pages.dev/admin/ works the same way, with a yellow Practice Mode bar. Nothing done there reaches the real website.
- **Printed card:** `print/card.html` is the one-page card kept beside the computer. If a button is renamed or added, change the card to match, then run `print/make-card.ps1` to make `print/card.pdf` for printing.
- **New names:** when a new presenter, event, venue or link name is typed in the app, the alert email lists it under "New names to check". If it is spelled the way you want, add it to the right list in `site/data/names.js` by hand, so the app recognises it next time. The app can never change that file.

## Changing files by hand

Interviews, the stream address and anything the app does not cover are changed by hand. All these files are in the `site` folder. Open them in Notepad. Change only the words between quotation marks, and keep every comma, bracket and quotation mark in place.

The app changes files on GitHub directly, so get the latest copy onto this computer before you start. Hand changes then go online the same way as before: commit, push, open a pull request and merge it. Cloudflare checks the files first, and if one is broken it keeps the old website up and the build shows as failed.

To see your change before it goes online, right-click `preview.ps1` and choose **Run with PowerShell**, then go to http://localhost:8321/ in your browser. Nothing goes online from this. Close the PowerShell window when you've finished.

## Changing the schedule

Use **Change Schedule** in the app where you can. To change it by hand, open `site/data/schedule.js`. Each show looks like this:

```
{"id":"mon-tim-coughlan-1900","presenter":"Tim Coughlan","time":"7.00 pm - 9.00 pm","start":"19:00","end":"21:00","contact":"For Requests Email {email}","photo":"images/presenters/tim-coughlan-photo-1.jpg"},
```

- Every name and value needs double quotes, and the last item in a list has no comma after it.
- `id` must be different for every show.
- `time` is what visitors read. Use the same style as the other shows.
- `start` and `end` are in 24-hour Irish time and decide when the show is highlighted as on air. If you change the time, change these too.
- If a show runs past midnight, keep counting: `24:00` is midnight, `24:30` is 12.30 am, `26:00` is 2 am. Keep it under the day the show starts.
- To mark a repeat, add `"repeat":true,` to the show.
- `{email}` is filled in with the station's address automatically.
- To add a show, copy a whole entry, including its comma, and change the details.

The clock changes in spring and autumn are handled automatically.

The list at the end of the file, `"oneOffs"`, holds changes for a single date made in the app ("Just this week" or "Just one other date"). Each one stops applying by itself after its date. Leave these entries alone; use Undo in the app to take one back.

This file, and the other files the app writes (`posters.js`, `gallery.js`, `home-photos.js`, `links.js` and `change-log.js`), must stay strict JSON: every name in double quotes and no comma after the last item. The app cannot read them otherwise. `change-log.js` and `last-change.json` are written only by the app; never change them by hand.

## Adding a gig poster

Use **Add Gig Poster** in the app. It sizes the picture, checks it isn't already up, and takes it down after the last gig. To do it by hand:

1. Put the picture in `site/images/posters/`. Use a simple name with no spaces, such as `dance-december.jpg`.
2. Open `site/data/posters.js` and add a line in the list:

```
  {"file":"images/posters/dance-december.jpg","w":800,"h":1100,"lastDate":"2026-12-31"},
```

`lastDate` is the date of the last gig, as year-month-day. The poster disappears the day after. For a poster with no end, use `"noEnd":true` in its place.

`w` and `h` are the picture's width and height in pixels. In File Explorer, right-click the picture and look under Properties, then Details. To remove a poster, delete its line. The last line in the list doesn't need a comma.

## Adding an interview

1. Keep the MP3 under 25 MB. Use a simple name with no spaces, and put it in `site/audio/`.
2. Open `site/data/interviews.js`, find the presenter, and add a line to their list:

```
    { title: "Michelle Interviews Someone New", file: "michelle_interviews_someone_new.mp3" },
```

A new presenter needs a new block, copied from an existing one. The filter button appears by itself.

## Changing the stream address

Open `site/data/config.js` and put the address between the quotes on the `streamUrl` line:

```
streamUrl: "https://your-stream-address-here",
```

The line below it, `nowPlayingUrl`, is where the site reads the song that is playing. If the stream moves to a different provider, put nothing between its quotes, and ask for the security rules in `site/_headers` to be updated before using a new address.

It must start with `https://`. Until it is filled in, Listen live says the stream has not been added yet. The email address and station name are in the same file.

The radio tries to start when the site opens. Most browsers wait for the visitor's first tap before allowing sound. To make it wait for Listen live instead, change `autoplay: true` to `autoplay: false`.

## Home page photos

The photos that rotate on the home page are listed in `site/data/home-photos.js`. Use **Home Page Photos** in the app to choose them from the gallery. At least 3 must stay.

## Links

Use the **Links** button in the updating app to add, change or take down a link. The entries are kept in `site/data/links.js`. Each has a name, a picture in `site/images/links/`, and pages whose `type` is `website`, `facebook`, `youtube`, `instagram`, `tiktok` or `spotify`. Every address must start with `https://`.

## Setting up the desktop icon

The icon is a shortcut to the updating app, named **Cork Music Station** to match the printed card. To make it again on a new or repaired Windows computer:

1. Right-click an empty part of the desktop and choose **New**, then **Shortcut**.
2. For the location, type `https://corkmusicstation.com/admin/` and press **Next**.
3. For the name, type `Cork Music Station` and press **Finish**.
4. Open the icon once and sign in with the Google account on the allow-list. The sign-in lasts a month, then it asks again.

The shortcut opens in the computer's usual web browser, so sign in in that browser. To change the picture on the icon, right-click it, choose **Properties**, then **Change Icon**.

For a practice icon, do the same with `https://practice.cork-music-station.pages.dev/admin/` and a name such as `Cork Music Station Practice`.

## If something stops working

A missing comma or quotation mark in one of these files stops that part of the page from appearing. Check the line you last changed against the examples above, or undo your change. If a hand change was refused, Cloudflare's build shows as failed and the old website stays up until it is fixed.

If the updating app goes wrong, it says "Nothing is broken. The old page is still there, and John has been told." and you get an email. `SETUP-CHECKLIST.md` section J covers a lost or stolen computer, phone or account.
