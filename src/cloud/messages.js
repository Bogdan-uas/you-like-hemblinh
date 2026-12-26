const TEXTS = {
    offline: "There's no connection to the cloud. Nothing was changed.",
    server: "The cloud had a problem. Nothing was changed, please try again later.",
    "not-set-up": "Cloud saves aren't set up on this website yet.",
    "signed-out": "You've been logged out. Please log in again.",
    full: "Your space in the cloud is full, so the save couldn't be uploaded. The last one in the cloud is still there.",
    "database-full": "The cloud is full right now, so the save couldn't be uploaded. The last one in the cloud is still there.",
    "too-big": "A part of your save is too big for the cloud. You can still download it as a file.",
    "no-save": "This save isn't in the cloud anymore.",
    "no-piece": "This save in the cloud is incomplete, so it wasn't loaded.",
    damaged: "This save is damaged, so it wasn't loaded. Your current save stayed as it was.",
    incomplete: "The upload wasn't complete. Please try again.",
    moved: "Your save kept changing while it was read. Pause the running simulation and try again.",
    newer: "This save comes from a newer version of the website. Reload the page and try again.",
    "not-a-save": "This isn't a save file of this website.",
    "other-tab": "This website is open in another tab too. Close it first, or it could overwrite the loaded save.",
    "storage-full": "There isn't enough space in your browser. Your current save stayed as it was.",
    storage: "The browser couldn't read or write the save. Your current save stayed as it was.",
    "old-browser": "Your browser is too old for this. Please update it.",
    "other-account": "You're logged in with another account now, so nothing was deleted. Please check it and try again.",
    "delete-failed": "Not everything could be deleted. Please try again.",
    "delete-unknown": "The connection was lost, so it's not clear if your account was deleted. Please check it here in a moment.",
    busy: "Something is still running. Please wait a moment.",
};

export const errorText = (error) => TEXTS[error?.code] ?? "Something went wrong. Nothing was changed.";

export const RESTORED = {
    cloud: "Your save from the cloud is loaded!",
    file: "Your save file is loaded!",
    undo: "Your old save is back!",
};
