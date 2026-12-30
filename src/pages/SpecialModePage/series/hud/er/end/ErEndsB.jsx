import { useEffect, useState } from "react";
import { SeriesBanner } from "../../../../components/SeriesBanner.jsx";
import { EndLine, EndScene, EndSets, EndTeam, Pieces } from "./endKit.jsx";
import css from "./ErEndsB.module.css";

const turnOf = (count, start = 0) => (i) => ({ "--a": `${start + (360 / count) * i}deg` });

const spotOf = (i) => ({ left: `${(i * 37 + 6) % 96}%`, top: `${(i * 23 + 5) % 58}%`, "--s": 0.5 + ((i * 5) % 7) / 8 });

export const NightfallEnd = ({ end }) => (
    <EndScene end={end} className={css.night}>
        <span className={css.night_sky} aria-hidden="true" />
        <Pieces count={22} className={css.night_star} styleOf={spotOf} />
        <span className={css.night_hill} data-far="true" aria-hidden="true" />
        <div data-stage className={css.stage}>
            <span className={css.night_halo} aria-hidden="true" />
            <div className={css.night_moon}>
                <span className={css.night_disc} aria-hidden="true">
                    <span className={css.night_shade} />
                </span>
                <EndTeam end={end} className={css.night_team} />
                <EndSets end={end} className={css.night_sets} />
            </div>
        </div>
        <span className={css.night_hill} aria-hidden="true" />
        <div data-stage className={css.stage} data-front="true">
            <EndLine end={end} className={css.night_line} />
        </div>
    </EndScene>
);

export const NorthlightEnd = ({ end }) => (
    <EndScene end={end} className={css.north}>
        <span className={css.north_sky} aria-hidden="true" />
        <Pieces count={9} className={css.north_ray} />
        <div data-stage className={css.stage}>
            <div className={css.north_berg}>
                <span className={css.north_ice} data-part="back" aria-hidden="true" />
                <span className={css.north_ice} data-part="left" aria-hidden="true" />
                <span className={css.north_ice} data-part="right" aria-hidden="true" />
                <EndTeam end={end} className={css.north_team} />
                <EndSets end={end} className={css.north_sets} />
            </div>
            <span className={css.north_sea} aria-hidden="true" />
            <div className={css.north_floe}>
                <EndLine end={end} className={css.north_line} />
            </div>
        </div>
    </EndScene>
);

export const LotusEnd = ({ end }) => (
    <EndScene end={end} className={css.pond}>
        <span className={css.pond_water} aria-hidden="true" />
        <div data-stage className={css.stage}>
            <Pieces count={4} className={css.pond_ring} />
            <span className={css.pond_pad} aria-hidden="true" />
            <span className={css.pond_flower} data-spot="1" aria-hidden="true" />
            <span className={css.pond_flower} data-spot="2" aria-hidden="true" />
            <span className={css.pond_flower} data-spot="3" aria-hidden="true" />
            <EndTeam end={end} className={css.pond_team} />
            <EndSets end={end} className={css.pond_sets} />
            <div className={css.pond_plaque}>
                <EndLine end={end} className={css.pond_line} />
            </div>
        </div>
    </EndScene>
);

const PETAL = "M0 0C-46 -70 -44 -170 0 -236C44 -170 46 -70 0 0Z";

export const BloomEnd = ({ end }) => (
    <EndScene end={end} className={css.bloom}>
        <span className={css.bloom_night} aria-hidden="true" />
        <div data-stage className={css.stage}>
            <svg className={css.bloom_flower} viewBox="-330 -330 660 660" aria-hidden="true">
                {[12, 12].map((count, ring) => (
                    <g key={ring} data-ring={ring}>
                        {Array.from({ length: count }, (_, i) => (
                            <g key={i} transform={`rotate(${(360 / count) * i + ring * 15}) scale(${ring ? 1.04 : 1.32})`}>
                                <path d={PETAL} className={css.bloom_petal} style={{ "--i": i + ring * 4 }} />
                            </g>
                        ))}
                    </g>
                ))}
            </svg>
            <span className={css.bloom_heart} aria-hidden="true" />
            <EndTeam end={end} className={css.bloom_team} />
            <EndSets end={end} className={css.bloom_sets} />
            <div className={css.bloom_band}>
                <EndLine end={end} className={css.bloom_line} />
            </div>
        </div>
    </EndScene>
);

export const FortuneEnd = ({ end }) => (
    <EndScene end={end} className={css.lucky}>
        <span className={css.lucky_felt} aria-hidden="true" />
        <Pieces count={26} className={css.lucky_bit} styleOf={(i) => ({ left: `${(i * 41) % 99}%`, "--d": `${900 + ((i * 197) % 1100)}ms`, "--tone": ["#f2c75a", "#c9342b", "var(--team)", "#fff6df"][i % 4] })} />
        <div data-stage className={css.stage}>
            <div className={css.lucky_mouth}>
                <div className={css.lucky_ticket}>
                    <span className={css.lucky_paper} aria-hidden="true" />
                    <span className={css.lucky_stub}>
                        <EndTeam end={end} className={css.lucky_team} />
                    </span>
                    <span className={css.lucky_main}>
                        <EndSets end={end} className={css.lucky_sets} />
                        <EndLine end={end} className={css.lucky_line} />
                    </span>
                    <span className={css.lucky_stamp} aria-hidden="true">GG</span>
                </div>
            </div>
            <span className={css.lucky_slot} aria-hidden="true" />
        </div>
    </EndScene>
);

export const CompassEnd = ({ end }) => (
    <EndScene end={end} className={css.voyage}>
        <span className={css.voyage_sea} aria-hidden="true" />
        <div data-stage className={css.stage}>
            <div className={css.voyage_map}>
                <span className={css.voyage_paper} aria-hidden="true" />
            </div>
            <span className={css.voyage_roll} data-side-of="left" aria-hidden="true" />
            <span className={css.voyage_roll} data-side-of="right" aria-hidden="true" />
            <span className={css.voyage_rose} aria-hidden="true">
                <Pieces count={8} className={css.voyage_point} styleOf={turnOf(8)} />
                <span className={css.voyage_ring} />
            </span>
            <EndTeam end={end} className={css.voyage_team} />
            <EndSets end={end} className={css.voyage_sets} />
            <EndLine end={end} className={css.voyage_line} />
        </div>
    </EndScene>
);

export const IslandEnd = ({ end }) => (
    <EndScene end={end} className={css.surf}>
        <span className={css.surf_sky} aria-hidden="true" />
        <div data-stage className={css.stage}>
            <span className={css.surf_rays} aria-hidden="true" />
            <div className={css.surf_sun}>
                <EndTeam end={end} className={css.surf_team} />
                <EndSets end={end} className={css.surf_sets} />
            </div>
        </div>
        <Pieces count={3} className={css.surf_wave} />
        <div data-stage className={css.stage} data-front="true">
            <div className={css.surf_board}>
                <EndLine end={end} className={css.surf_line} />
            </div>
        </div>
    </EndScene>
);

const FOLDS = ["#ff5a5f", "#ffb400", "#23c16b", "#2f7bff", "#9b51e0"];

const LateBanner = ({ end }) => {
    const [shown, setShown] = useState(end.still);
    useEffect(() => {
        if (shown) return undefined;
        const timer = setTimeout(() => setShown(true), 780);
        return () => clearTimeout(timer);
    }, [shown]);
    return shown ? <SeriesBanner team={end.team} size={104} celebrate={!end.still} /> : null;
};

export const FivefoldEnd = ({ end }) => (
    <EndScene end={end} className={css.fold}>
        <span className={css.fold_veil} aria-hidden="true" />
        <div data-stage className={css.fold_card}>
            <span className={css.fold_strips} aria-hidden="true">
                <Pieces count={5} className={css.fold_strip} styleOf={(i) => ({ background: FOLDS[i] })} />
            </span>
            <span className={css.fold_paper} aria-hidden="true" />
            <EndTeam end={end} className={css.fold_team} />
            <div className={css.fold_banner}>
                <LateBanner end={end} />
            </div>
            <EndSets end={end} className={css.fold_sets} />
            <span className={css.fold_pill}>
                <EndLine end={end} className={css.fold_line} />
            </span>
        </div>
    </EndScene>
);
