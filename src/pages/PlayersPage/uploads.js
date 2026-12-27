const PHOTO_PATHS = { photo: "/api/photos/", mine: "/api/cloud/photo/", held: "/api/admin/photo/" };

export const stillPath = (path) => `${path}?still=1`;

export const uploadPath = (look) => {
    const [kind, id] = (look ?? "").split(":");
    return id && Object.hasOwn(PHOTO_PATHS, kind) ? `${PHOTO_PATHS[kind]}${id}` : null;
};
