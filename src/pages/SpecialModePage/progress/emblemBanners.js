export const BANNER_PLACES = 8;

const TEAM_ID = /^(?:[1-9]|[1-5][0-9]|6[0-4])$/;

export const readBanners = (text) => {
    if (typeof text !== "string") return null;
    const ids = text.split("-");
    return ids.length === BANNER_PLACES && new Set(ids).size === BANNER_PLACES && ids.every((id) => TEAM_ID.test(id)) ? ids : null;
};

export const writeBanners = (ids) => ids.join("-");
