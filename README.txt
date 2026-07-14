ROMANTIC KODOM — CLEAN MOBILE VERSION

What was fixed:
- Proposal image is no longer cropped on phone.
- Removed all fixed image heights.
- Removed zoom animation that caused extra cropping.
- Removed unnecessary labels and descriptions.
- Kept only the proposal image, lyrics, time bar and two buttons.
- Fixed the initial time/progress issue.
- Song resets correctly after it ends or when the page is reopened.

Edit lyrics:
Open script.js and edit:

const lyrics = [
  { time: 16, text: "Your lyric here" }
];

time means seconds after the edited song begins.

Deploy:
Replace the old project files with everything from this folder, then redeploy.
