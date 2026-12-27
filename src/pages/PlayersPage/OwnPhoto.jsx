import { useEffect, useRef, useState } from "react";
import { FaCamera, FaTrash } from "react-icons/fa6";
import css from "./Players.module.css";
import page from "../SpecialModePage/SpecialModePage.module.css";
import toast from "../SpecialModePage/logic/renderSafeToast.js";
import { errorText } from "../../cloud/messages.js";
import { keepPhoto } from "../../cloud/mine.js";
import { dropPhoto, sendPhoto } from "../../cloud/profile.js";
import { Dialog } from "./Dialog.jsx";
import { PhotoCrop } from "./PhotoDialog.jsx";
import { Mark } from "./Mark.jsx";
import { Banner } from "./banners.jsx";
import { Picture } from "./pictures.jsx";
import { SHAPES, openPhoto } from "./photoCrop.js";

const TEXTS = {
    picture: {
        title: "Your own picture",
        mine: "My own picture",
        upload: "Upload a picture",
        saved: "Your new picture is there!",
        deleted: "Your picture is deleted.",
        hidden: "Other players reported your picture, so it's hidden until it's checked. You can use another one in the meantime.",
        locked: "You can't upload pictures right now, but all the drawn ones are there for you.",
        hint: "A JPG, PNG, WebP or GIF picture, best 384 x 384 px or bigger. Up to 8 MB, animated ones up to 4 MB and 15 seconds. You choose the part you want to show, and it's saved right away.",
    },
    banner: {
        title: "Your own banner",
        mine: "My own banner",
        upload: "Upload a banner",
        saved: "Your new banner is there!",
        deleted: "Your banner is deleted.",
        hidden: "Other players reported your banner, so it's hidden until it's checked. You can use another one in the meantime.",
        locked: "You can't upload banners right now, but all the drawn ones are there for you.",
        hint: "A JPG, PNG, WebP or GIF picture, best 1536 x 320 px or bigger. Up to 8 MB, animated ones up to 4 MB and 15 seconds. You choose the part you want to show, and it's saved right away.",
    },
};

const tell = (error) => {
    toast.error(errorText(error), { duration: 6000 });
    if (!error.code) console.error(error);
};

export function OwnPhoto({ kind = "picture", userId, profile, value, onPick }) {
    const isBanner = kind === "banner";
    const texts = TEXTS[kind];
    const upload = isBanner ? profile.cover : profile.photo;
    const [photo, setPhoto] = useState(null);
    const [open, setOpen] = useState(false);
    const [busy, setBusy] = useState(false);
    const fileRef = useRef(null);
    const own = upload ? `mine:${upload.id}` : null;

    useEffect(() => () => URL.revokeObjectURL(photo?.url ?? ""), [photo]);

    const choose = async (event) => {
        const [file] = event.target.files;
        event.target.value = "";
        if (!file) return;
        try {
            setPhoto(await openPhoto(file, SHAPES[kind]));
            setOpen(true);
        } catch (error) {
            tell(error);
        }
    };

    const use = async (cut) => {
        try {
            keepPhoto(userId, await sendPhoto(kind, await cut()), kind);
            setOpen(false);
            toast.always(texts.saved, { icon: "📸", duration: 2500 });
        } catch (error) {
            tell(error);
        }
    };

    const remove = async () => {
        setBusy(true);
        try {
            keepPhoto(userId, await dropPhoto(kind), kind);
            toast.always(texts.deleted, { icon: "🗑️", duration: 2500 });
        } catch (error) {
            tell(error);
        } finally {
            setBusy(false);
        }
    };

    return (
        <div className={css.own_photo}>
            {own ? (
                <button type="button" className={isBanner ? css.own_banner : css.picture_choice} aria-pressed={value === own} aria-label={texts.mine} title={texts.mine} onClick={() => onPick({ [kind]: own })}>
                    {isBanner ? <span className={css.banner_art}><Banner banner={own} /></span> : <Picture picture={own} />}
                    <Mark />
                </button>
            ) : (
                <span className={`${css.no_photo} ${isBanner ? css.no_banner : ""}`}><FaCamera aria-hidden="true" /></span>
            )}
            <div className={css.own_photo_text}>
                <p className={page.settings_info_text}>{texts.title}</p>
                <p className={page.settings_hint} data-photo-hint>{upload?.hidden ? texts.hidden : profile.noUploads ? texts.locked : texts.hint}</p>
                <div className={css.head_buttons}>
                    <button type="button" className={`${page.gamble_button} ${css.with_icon} ${profile.noUploads ? page.locked : ""}`} disabled={profile.noUploads} onClick={() => fileRef.current?.click()}>
                        <FaCamera aria-hidden="true" />
                        {own ? "Change it" : texts.upload}
                    </button>
                    {own ? (
                        <button type="button" className={`${page.cancel_button} ${css.with_icon} ${busy ? page.locked : ""}`} disabled={busy} onClick={remove}>
                            <FaTrash aria-hidden="true" />
                            Delete it
                        </button>
                    ) : null}
                </div>
            </div>
            <input ref={fileRef} type="file" accept="image/*" className={css.file} aria-label={texts.title} tabIndex={-1} onChange={choose} />
            <Dialog open={open} title={texts.title} wide={isBanner} onClose={() => setOpen(false)}>
                {photo ? <PhotoCrop photo={photo} isBanner={isBanner} onCancel={() => setOpen(false)} onUse={use} /> : null}
            </Dialog>
        </div>
    );
}
