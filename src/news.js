// What each version added, newest first, for the "What's new" window. Keep it short and simple enough for a child. [icon, name, what it is]
export const NEWS = [
  ['0.5.0', [
    ['redo', 'Updates with one button', 'When a new version is ready, FrameByFrame tells you. Press Update and it does the rest.'],
    ['help', 'The “?” guide', 'Explains every button. It’s next to the movie’s name at the top.'],
    ['select', 'Select and move', 'Pick up drawings and stickers, then move them, resize them or turn them. It’s in Draw.'],
    ['bucket', 'Fill', 'Fills closed shapes with color. It’s in Draw.'],
    ['ghost', 'Opacity', 'Makes the pen, laser, fill and stickers see-through.'],
    ['mouse', 'Scroll to change size', 'Scroll over the picture for a bigger or smaller pen, laser or eraser.'],
    ['flag', 'Saves', 'Press Save to make a checkpoint. Go back to any of them from the list at the top.'],
    ['copy', 'Duplicate', 'Makes a second copy of a whole movie. It’s in My movies.'],
    ['folder', 'Choose where to save', 'Save videos to any folder, or to a flash drive you plug in.'],
    ['film', 'Move a project to another computer', 'Save a video with its whole project inside, then open it with “Load a project”.'],
    ['undo', 'Fixed', 'Undo no longer mixes up two movies when you switch between them.'],
  ]],
];
export const later = (a, b) => { const x = a.split('.').map(Number), y = b.split('.').map(Number); for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] > y[i]; return false; };
