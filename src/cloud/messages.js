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
    "bad-name": "This name doesn't work. Use 3 to 20 letters and numbers. Spaces, dots, dashes and underscores are fine in between.",
    "name-taken": "This name is already taken. Please choose another one.",
    "bad-profile": "This couldn't be saved. Reload the page and try again.",
    "needs-name": "Choose a name first.",
    "needs-save": "Save to the cloud once first, so your profile has something to show.",
    "no-player": "There's no public profile with this name.",
    banned: "Your account is banned. You can see why in the Account tab.",
    "network-banned": "Logging in from your network is blocked right now. You can still play everything without an account.",
    "no-uploads": "You can't upload anything right now. You can still choose one of the drawn pictures and banners.",
    "bad-photo": "This picture doesn't work. Use a JPG, PNG, WebP or GIF picture.",
    "small-photo": "This picture is too small. It needs at least 48 pixels on each side.",
    "small-banner": "This picture is too small for a banner. It needs at least 400 x 100 pixels.",
    "big-photo": "This file is too big. It can have 8 MB at most.",
    "big-animation": "This animation is too big. Animated pictures can have 4 MB at most.",
    "long-animation": "This animation is too long. It can have 15 seconds and 300 frames at most.",
    "heavy-animation": "This animation is too much for the website. Please try a shorter or smaller one.",
    "other-animation": "This kind of animation doesn't work here. Use a GIF or an animated WebP.",
    "photo-blocked": "This picture was removed from the website before, so it can't be used. Please choose another one.",
    "photo-waiting": "This picture is being checked right now. Please choose another one.",
    "too-many-photos": "That's enough new pictures for one day. Please try again tomorrow.",
    "no-photo": "This picture isn't there anymore. Reload the page and try again.",
    "name-locked": "Your name can't be changed right now.",
    "bad-report": "This report couldn't be sent. Reload the page and try again.",
    "drawn-picture": "This picture is one of the website's own, so it can't be reported.",
    "drawn-banner": "This banner is one of the website's own, so it can't be reported.",
    "already-reported": "You already reported this player. It will be checked.",
    "too-many-reports": "That's enough reports for one day. Please try again tomorrow.",
    "no-reports": "You can't report players right now.",
    "bad-bug": "Please describe the bug in a few words.",
    "too-many-bugs": "That's enough bug reports for one day. Please try again tomorrow.",
    "bug-closed": "This report was closed in the meantime, so your message wasn't sent.",
    "no-bug": "This report isn't there anymore.",
    "many-answers": "This chat is full. If there's more to say, send a new report.",
    "bugs-full": "There are too many bug reports right now. Please try again tomorrow.",
    "no-bugs": "You can't send bug reports right now.",
    busy: "Something is still running. Please wait a moment.",
    "bad-username": "This username doesn't work. Use 3 to 20 English letters and numbers. Dots, dashes and underscores are fine in between.",
    "short-password": "This password is too short. It needs at least 10 characters.",
    "long-password": "This password is too long. It can have 128 characters at most.",
    "easy-password": "This password is too easy to guess. Please choose a stronger one.",
    "wrong-login": "The username or the password is wrong.",
    "wrong-password": "This password is wrong.",
    "wrong-code": "The username or the recovery code is wrong.",
    "wrong-mail-code": "This code is wrong or too old. Check it again, or get a new one.",
    "bad-email": "This email address doesn't work. Please check it.",
    "email-taken": "This email already belongs to another account here.",
    "mail-failed": "The email couldn't be sent. Please try again later.",
    "mail-full": "No more emails can be sent today. Please try again tomorrow.",
    "no-mail": "Emails aren't set up on this website yet.",
    "same-password": "That's already your password. Please choose a new one.",
    "link-over": "This link was already used, or it's too old. Please get a new one.",
    "login-again": "Please log in again first.",
    switched: "You're logged in with another account now. Please check it and try again.",
    "way-exists": "You already have this way to log in.",
    "no-way": "This way to log in isn't there anymore.",
    "last-way": "This is your only way to log in, so it can't be removed.",
    "owner-needs-google": "This account needs Google for the admin page, so it can't be removed.",
    "no-password": "This account has no password.",
    "too-many-passkeys": "You have 10 passkeys already. Remove one first.",
    "no-passkey": "This passkey doesn't belong to an account here. Log in another way.",
    "passkey-failed": "The passkey didn't work. Please try again.",
    "passkey-exists": "This device already has a passkey for your account.",
    "slow-down": "That was a bit too fast. Please wait a moment and try again.",
    "other-owner": "This account already belongs to another player here, so it can't be connected.",
    "other-way": "There's already an account with this email. Log in the way you did before.",
    "login-stopped": "The login was stopped. Nothing was changed.",
};

const LOGIN_ERRORS = {
    account_already_linked_to_different_user: "other-owner",
    account_not_linked: "other-way",
    access_denied: "login-stopped",
};

export const loginErrorText = (name) => (LOGIN_ERRORS[name] ? TEXTS[LOGIN_ERRORS[name]] : "The login didn't work. Please try again.");

const waitText = (minutes) => {
    if (minutes > 90) return `${Math.ceil(minutes / 60)} hours`;
    return minutes === 1 ? "a minute" : `${minutes} minutes`;
};

export const errorText = (error) => {
    const minutes = error?.extra?.minutes ?? 1;
    if (error?.code === "too-many-tries") return `Too many tries. Please wait ${waitText(minutes)} and try again.`;
    if (error?.code === "too-many-mails") return `That's enough emails for now. Please wait ${waitText(minutes)} and try again.`;
    if (error?.code === "too-many-accounts") return `Too many new accounts came from your internet connection. Please wait ${waitText(minutes)} and try again.`;
    return TEXTS[error?.code] ?? "Something went wrong. Nothing was changed.";
};

export const AUTO_TROUBLE = {
    conflict: "Paused: this device and the cloud have different saves. Use Save to cloud or Load from cloud to decide which one stays.",
    full: "Paused: your space in the cloud is full.",
    "database-full": "Paused: the cloud is full right now. It's tried again by itself.",
    "too-big": "Paused: a part of your save is too big for the cloud.",
    banned: "Your account is banned. You can see why in the Account tab.",
    offline: "The cloud couldn't be reached. It's tried again by itself.",
};

export const RESTORED = {
    cloud: "Your save from the cloud is loaded!",
    file: "Your save file is loaded!",
    undo: "Your old save is back!",
};
