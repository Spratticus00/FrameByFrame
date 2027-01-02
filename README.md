# FrameByFrame

A stop motion studio for kids, for Mac, Windows and Linux. It works offline, with no ads, accounts or watermarks.

## Download

Get the newest version from the [Releases page](https://github.com/Spratticus00/FrameByFrame/releases/latest).

| Your computer | File to download |
|---|---|
| Older Mac (macOS 10.13 to 12) | the one ending in `older-Mac.dmg` |
| Intel Mac (macOS 13 or newer) | the one ending in `mac-x64.dmg` |
| Apple silicon Mac (macOS 13 or newer) | the one ending in `mac-arm64.dmg` |
| Windows 10 or 11, 64-bit | the one ending in `win-x64.exe` |
| Linux, 64-bit | the `.AppImage`, or the `.deb` for Ubuntu, Debian and Mint |

To see which Mac you have, open the Apple menu and choose **About This Mac**.

The installers are not signed, so the first launch shows a warning.

- **Mac:** drag FrameByFrame to Applications. Control-click it, choose Open, then Open again. On newer versions, go to System Settings, Privacy & Security, then Open Anyway.
- **Windows:** choose More info, then Run anyway.
- **Linux AppImage:** in the file's properties, allow it to run as a program, then double-click it.

The older-Mac version runs on Electron 22, the last version for macOS 10.13 and 10.14. It no longer gets security updates. FrameByFrame loads only its own files and goes online only to look for a new version here on GitHub, which keeps that risk small.

## Updates

From version 0.5.0 on, the installed app looks for a new release when it opens and shows an **Update** button. It downloads the right file for the computer, checks it against the fingerprint GitHub publishes, installs it and opens again. Versions before 0.5.0 have to be updated by hand once. Nothing about the person or their movies is sent.

After an update, a **What's new** window lists the changes. Its text is in `src/news.js`.

## Releases

Every change pushed to `main` becomes a new release by itself, numbered in order: 0.5.0, 0.5.1, 0.5.2. GitHub builds the apps, checks that they open, save and update on Mac, Windows and Linux, and then puts them on the Releases page. If a check fails, nothing is released. It takes about 10 minutes.

Before pushing, raise `version` in `desktop/package.json` and describe the change in `src/news.js`, so **What's new** can show it. If the number was not raised, the last part goes up by one.

## Work on the app

Needs Node 22.

```
npm ci && npm run build
cd desktop && npm ci && npm start
```

- `src/` is the app: `main.js` (screens and editing), `camera.js`, `paint.js` (green screen, drawing, titles), `match.js` (smart paint-out), `shapes.js` (line smoothing), `color.js` (color wheel), `sound.js` (sound effects and mixing), `tune.js` (speed and pitch), `movie.js` (MP4), `store.js` (saving)
- `desktop/` is the window and installer settings

Run `npm run build` again after changing anything in `src/`.

## Keys

| Key | Does |
|---|---|
| Space or Enter | Take photo |
| P | Play or stop |
| L | Loop on or off |
| [ and ] | Smaller or bigger brush |
| Shift+click | Highlight every frame from the last one you clicked |
| Ctrl+click or Cmd+click | Add or remove one frame |
| Ctrl+A or Cmd+A | Highlight every frame |
| Left and right arrows | Step through photos (hold Shift to move one) |
| D | Copy photo |
| Delete | Delete photo |
| Ctrl+Z or Cmd+Z | Undo (add Shift to redo) |

## Paint out a support

1. Open **Paint out**, clear the set, and choose **Capture empty set**. You can also select a photo of the empty set and choose **Use as empty set?** in the toolbar.
2. Put the figure on its support and take photos. Do not move the camera or lights.
3. Click a photo, open **Paint out**, and paint over the support. **Bring back** fixes slips. With the square brush, scroll over the picture to turn it.

The two pictures are lined up and color matched automatically (**Smart match**).

## Flipbooks

Choose **My movies**, then **New flipbook** to draw every frame with the mouse. No camera needed. Each new page starts with the drawing from the page before it, so only the moving parts need erasing. Kept lines stay as solid as on the last page, and erased parts stay visible as a faded ghost that never shows in the movie. Shaky lines are smoothed, and rough lines, circles, ovals, squares, rectangles, triangles and stars are straightened out.

The eraser has the same options as Paint out: **Erase**, **Bring back**, round or square brush, and an exact edge. Drawings on photos and in flipbooks share the same line smoothing.

## Stickers

Open **Draw**, then **Stickers**, then **Make a sticker**. Draw on the checkered sheet, which stays see-through, and save it. Stickers are kept for all movies and flipbooks on that computer. Before placing one, scroll to resize it and press the left or right arrow to turn it. A placed sticker can be erased like any drawing.

Scroll over the picture to change the size of the pen, laser or eraser. The number beside each slider can be typed, and the round arrow puts the usual size back. **Opacity** makes the pen, laser, fill and stickers see-through. Shift and scroll turns the square eraser. In Paint out, scrolling turns the square brush and Shift and scroll changes its size.

The **?** button beside the movie's name opens a full guide to every button, written for kids. Its text is in `src/help.js`.

## Moving drawings

In **Draw**, choose **Select**. **Box** makes a rectangle (hold Shift for a square). **Freeform** follows your own line. Every drawing or sticker that the box or line touches, or that is inside it, is selected. The photo and the paper never are.

- Drag the selection to move it, scroll to change its size, and press the left or right arrow key to turn it. Delete removes it.
- Afterwards they are ordinary drawings again, so they can be erased, filled or selected again.
- A fill that runs to the edge of the picture counts as a backdrop. It is only selected when the box covers all of it.

## Saves and copies

The app saves your work all the time. **Save** makes an extra save state you can come back to, as many as you like.

- Saves are named Save 1, Save 2 and so on. Pick one from the list beside the button to go back to it. Later saves are kept.
- After going back from Save 10 to Save 5, new saves are named Save 5.1, Save 5.2 and so on.
- Undo right after going back returns to where you were.
- In **My movies**, **Duplicate** makes a complete second copy of a movie or flipbook, with its drawings, sounds, recordings and saves.

## Fill bucket

In **Draw**, choose **Fill**, pick a color and click inside a closed shape. Only the drawing counts, never the photo behind it. It also works in flipbooks and stickers.

## Saving videos and moving projects

After **Make movie** finishes, **Save to** lists the Movies folder, the desktop and any plugged-in drive. **Another folder or drive** opens the computer's own folder picker. The app remembers the choice.

Tick **Include the whole project** to put everything inside the video: photos, drawings, sounds, recordings and saves. The video still plays anywhere. On another computer, open FrameByFrame, go to **My movies**, choose **Load a project** and pick the video. Apps and websites that shrink videos remove the project, so move the file with a drive or send the original.

## Sound effects and voice-overs

Open **Sound**. Two lines appear under the frames: sound effects, then voice-over.

- **Effects:** click a name to hear it, and press **+** to add it to the selected frame. **Keep playing into the next frames** lets it finish. Turned off, it stops with its frame, or after as many frames as you choose.
- **My sounds:** **Record a sound** uses the microphone. Quiet at the start and end is trimmed for you, and you can adjust it, name it and save it. **Add a file** takes MP3, WAV, M4A and OGG. Saved sounds are kept for every movie on that computer.
- **Voice-over:** press **Record voice-over**. After a 3, 2, 1 count the movie plays while you talk.
- **Moving:** drag a sound along its line, or click it and use the left and right arrow keys. Effects step from frame to frame, and voice-overs slide freely. **Lock in place** stops a sound from being moved or deleted.
- **Speed and pitch:** click a sound on its line. **Speed** goes from 10% to 1000% without changing how high it sounds, and **Pitch** goes up or down 24 half steps without changing its length.
- Sounds can overlap and play together. Each one stays with its picture when frames are added, moved or deleted.

Built-in effects are the MP3 files in `src/sounds/`. To add one, put the file there and list it at the top of `src/sound.js`.

## Credits

Video: h264-mp4-encoder (MIT). Fonts: Shantell Sans and Atkinson Hyperlegible (SIL Open Font License). Sound encoder: @mediabunny/aac-encoder (MPL-2.0). Built-in pictures and the camera and page sounds were made for this app. The other sound effects were supplied by the project owner; check that you may share them before publishing the app. H.264 may need a patent license if you sell the app or distribute it widely.
