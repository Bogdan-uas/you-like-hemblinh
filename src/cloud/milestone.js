export const MILESTONE_EVENT = "save-milestone";

export const announceMilestone = () => window.dispatchEvent(new Event(MILESTONE_EVENT));
