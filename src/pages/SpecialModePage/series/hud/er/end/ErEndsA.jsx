import { EndLine, EndScene, EndSets, EndTeam, Pieces } from "./endKit.jsx";
import css from "./ErEndsA.module.css";

const HEX = Array.from({ length: 6 }, (_, i) => {
    const at = (n) => [50 + 50 * Math.cos((Math.PI / 3) * n - Math.PI / 2), 50 + 50 * Math.sin((Math.PI / 3) * n - Math.PI / 2)];
    const [a, b] = [at(i), at(i + 1)];
    const out = Math.PI / 3 * (i + 0.5) - Math.PI / 2;
    return {
        clipPath: `polygon(50% 50%, ${a[0].toFixed(2)}% ${a[1].toFixed(2)}%, ${b[0].toFixed(2)}% ${b[1].toFixed(2)}%)`,
        "--fx": `${(Math.cos(out) * 220).toFixed(0)}%`,
        "--fy": `${(Math.sin(out) * 160).toFixed(0)}%`,
        "--fr": `${i % 2 ? 90 : -90}deg`,
        "--shade": [0.26, 0.08, -0.12, -0.24, -0.1, 0.12][i],
    };
}).map(({ "--shade": shade, ...rest }) => ({ ...rest, "--shade": shade > 0 ? `rgba(255, 255, 255, ${shade})` : `rgba(0, 0, 20, ${-shade})` }));

export const PemEnd = ({ end }) => (
    <EndScene end={end} className={css.pem}>
        <span className={css.pem_left} aria-hidden="true" />
        <span className={css.pem_right} aria-hidden="true" />
        <div data-stage className={css.stage}>
            <span className={css.pem_glow} aria-hidden="true" />
            <div className={css.pem_gem}>
                <Pieces count={6} className={css.pem_shard} styleOf={(i) => HEX[i]} />
                <span className={css.pem_flash} aria-hidden="true" />
                <EndTeam end={end} className={css.pem_team} />
                <EndSets end={end} className={css.pem_sets} />
            </div>
            <EndLine end={end} className={css.pem_line} />
        </div>
    </EndScene>
);

export const PemOfficialEnd = ({ end }) => (
    <EndScene end={end} className={css.paragon}>
        <span className={css.paragon_bg} aria-hidden="true" />
        <div data-stage className={css.stage}>
            <span className={css.paragon_rays} aria-hidden="true" />
            <div className={css.paragon_drop}>
                <span className={css.paragon_cloth} aria-hidden="true" />
                <EndTeam end={end} className={css.paragon_team} />
                <EndSets end={end} className={css.paragon_sets} />
            </div>
            <span className={css.paragon_rail} aria-hidden="true" />
            <div className={css.paragon_plaque}>
                <EndLine end={end} className={css.paragon_line} />
            </div>
        </div>
    </EndScene>
);

export const GplEnd = ({ end }) => (
    <EndScene end={end} className={css.gpl}>
        <span className={css.gpl_wall} aria-hidden="true" />
        <Pieces count={5} className={css.gpl_band} />
        <div data-stage className={css.stage}>
            <div className={css.gpl_poster}>
                <span className={css.gpl_paper} aria-hidden="true" />
                <span className={css.gpl_tape} data-side-of="left" aria-hidden="true" />
                <span className={css.gpl_tape} data-side-of="right" aria-hidden="true" />
                <EndTeam end={end} className={css.gpl_team} />
                <span className={css.gpl_word}>GG</span>
                <EndSets end={end} className={css.gpl_sets} />
            </div>
            <div className={css.gpl_strip}>
                <EndLine end={end} className={css.gpl_line} />
            </div>
        </div>
    </EndScene>
);

export const GccEnd = ({ end }) => (
    <EndScene end={end} className={css.gcc}>
        <span className={css.gcc_bg} aria-hidden="true" />
        <div data-stage className={css.stage}>
            <Pieces count={6} className={css.gcc_arrow} />
            <EndTeam end={end} className={css.gcc_team} />
            <EndSets end={end} className={css.gcc_sets} />
            <div className={css.gcc_bar}>
                <EndLine end={end} className={css.gcc_line} />
            </div>
        </div>
    </EndScene>
);

export const PgxEnd = ({ end }) => (
    <EndScene end={end} className={css.pgx}>
        <span className={css.pgx_wall} aria-hidden="true">
            <Pieces count={5} className={css.pgx_pill} />
        </span>
        <div data-stage className={css.stage}>
            <div className={css.pgx_card}>
                <EndTeam end={end} className={css.pgx_team} />
                <span className={css.pgx_word}>GG</span>
                <EndSets end={end} className={css.pgx_sets} />
                <EndLine end={end} className={css.pgx_line} />
            </div>
        </div>
    </EndScene>
);

export const PgxOfficialEnd = ({ end }) => (
    <EndScene end={end} className={css.dominion}>
        <span className={css.dominion_door} data-side-of="left" aria-hidden="true" />
        <span className={css.dominion_door} data-side-of="right" aria-hidden="true" />
        <div data-stage className={css.stage}>
            <span className={css.dominion_glow} aria-hidden="true" />
            <div className={css.dominion_shield}>
                <span className={css.dominion_rim} aria-hidden="true" />
                <span className={css.dominion_face} aria-hidden="true">
                    <span className={css.dominion_shine} />
                </span>
                <EndTeam end={end} className={css.dominion_team} />
                <EndSets end={end} className={css.dominion_sets} />
            </div>
            <div className={css.dominion_bar}>
                <EndLine end={end} className={css.dominion_line} />
            </div>
        </div>
    </EndScene>
);

export const CstEnd = ({ end }) => (
    <EndScene end={end} className={css.cst}>
        <span className={css.cst_bg} aria-hidden="true" />
        <div data-stage className={css.stage}>
            <Pieces count={4} className={css.cst_ring} />
            <div className={css.cst_octagon}>
                <EndTeam end={end} className={css.cst_team} />
                <EndSets end={end} className={css.cst_sets} />
            </div>
            <div className={css.cst_bar}>
                <EndLine end={end} className={css.cst_line} />
            </div>
        </div>
    </EndScene>
);

const BARS = [16, 24, 20, 33, 29, 42, 38, 52, 60, 55, 70, 78, 74, 88, 100];

export const FaceoffEnd = ({ end }) => (
    <EndScene end={end} className={css.elo}>
        <span className={css.elo_bg} aria-hidden="true" />
        <span className={css.elo_chart} aria-hidden="true">
            <Pieces count={BARS.length} className={css.elo_bar} styleOf={(i) => ({ height: `${BARS[i]}%` })} />
        </span>
        <div data-stage className={css.stage}>
            <div className={css.elo_card}>
                <EndTeam end={end} className={css.elo_team} />
                <span className={css.elo_words}>
                    <EndLine end={end} className={css.elo_line} />
                    <EndSets end={end} className={css.elo_sets} />
                </span>
            </div>
        </div>
    </EndScene>
);

export const FaceoffOfficialEnd = ({ end }) => (
    <EndScene end={end} className={css.sovereign}>
        <span className={css.sovereign_bg} aria-hidden="true" />
        <div data-stage className={css.stage}>
            {["left", "right"].map((side) => (
                <span key={side} className={css.sovereign_wing} data-side-of={side} aria-hidden="true">
                    <Pieces count={7} className={css.sovereign_feather} />
                </span>
            ))}
            <div className={css.sovereign_core}>
                <span className={css.sovereign_rim} aria-hidden="true" />
                <span className={css.sovereign_face} aria-hidden="true" />
                <EndTeam end={end} className={css.sovereign_team} />
                <EndSets end={end} className={css.sovereign_sets} />
            </div>
            <div className={css.sovereign_plate}>
                <EndLine end={end} className={css.sovereign_line} />
            </div>
        </div>
    </EndScene>
);

export const PbsEnd = ({ end }) => (
    <EndScene end={end} className={css.pbs}>
        <span className={css.pbs_blinds} aria-hidden="true">
            <Pieces count={6} className={css.pbs_blind} />
        </span>
        {end.coins ? <Pieces count={14} className={css.pbs_coin} styleOf={(i) => ({ left: `${(i * 37) % 97}%`, "--d": `${700 + ((i * 263) % 1500)}ms`, "--s": 0.6 + ((i * 3) % 5) / 6 })} /> : null}
        <div data-stage className={css.stage}>
            <div className={css.pbs_slab}>
                <span className={css.pbs_mark} aria-hidden="true" />
                <EndTeam end={end} className={css.pbs_team} />
                <EndLine end={end} className={css.pbs_line} />
                <EndSets end={end} className={css.pbs_sets} />
            </div>
        </div>
    </EndScene>
);

export const SwcEnd = ({ end }) => (
    <EndScene end={end} className={css.swc}>
        <Pieces count={5} className={css.swc_slab} />
        <div data-stage className={css.stage}>
            <span className={css.swc_card} data-back="left" aria-hidden="true" />
            <span className={css.swc_card} data-back="right" aria-hidden="true" />
            <div className={css.swc_card}>
                <span className={css.swc_shine} aria-hidden="true" />
                <EndTeam end={end} className={css.swc_team} />
                <EndSets end={end} className={css.swc_sets} />
            </div>
            <div className={css.swc_tile}>
                <EndLine end={end} className={css.swc_line} />
            </div>
        </div>
    </EndScene>
);

const STRIKE = "M640 -260 L560 -60 L650 -78 L584 86 L668 66 L600 236";
const FORKS = ["M585 60 L450 150 L486 160 L330 270", "M640 72 L790 140 L752 156 L910 262"];

export const SwcOfficialEnd = ({ end }) => (
    <EndScene end={end} className={css.tempest}>
        <span className={css.tempest_bg} aria-hidden="true" />
        <span className={css.tempest_flash} aria-hidden="true" />
        <div data-stage className={css.stage}>
            <svg className={css.tempest_sky} viewBox="0 0 1240 560" aria-hidden="true">
                {FORKS.map((path) => (
                    <g key={path} className={css.tempest_fork}>
                        <path d={path} />
                        <path d={path} />
                    </g>
                ))}
                <g className={css.tempest_bolt}>
                    <path d={STRIKE} />
                    <path d={STRIKE} />
                    <path d={STRIKE} />
                </g>
            </svg>
            <div className={css.tempest_rock}>
                <span className={css.tempest_face} aria-hidden="true" />
                <EndTeam end={end} className={css.tempest_team} />
                <EndSets end={end} className={css.tempest_sets} />
                <span className={css.tempest_plate}>
                    <EndLine end={end} className={css.tempest_line} />
                </span>
            </div>
        </div>
    </EndScene>
);

export const EwcEnd = ({ end }) => (
    <EndScene end={end} className={css.ewc}>
        <span className={css.ewc_sweep} data-layer="orange" aria-hidden="true" />
        <span className={css.ewc_sweep} data-layer="team" aria-hidden="true" />
        <span className={css.ewc_sweep} data-layer="black" aria-hidden="true" />
        <div data-stage className={css.stage}>
            <div className={css.ewc_key}>
                <span className={css.ewc_base} aria-hidden="true" />
                <span className={css.ewc_light} aria-hidden="true" />
                <span className={css.ewc_cap}>
                    <span className={css.ewc_lit} aria-hidden="true" />
                    <EndTeam end={end} className={css.ewc_team} />
                </span>
            </div>
            <div className={css.ewc_bar}>
                <EndLine end={end} className={css.ewc_line} />
                <EndSets end={end} className={css.ewc_sets} />
            </div>
        </div>
    </EndScene>
);

const AIMS = [-34, -18, 0, 18, 34];

export const EssEnd = ({ end }) => (
    <EndScene end={end} className={css.ess}>
        <span className={css.ess_bg} aria-hidden="true" />
        <div data-stage className={css.stage}>
            <Pieces count={5} className={css.ess_beam} styleOf={(i) => ({ rotate: `${AIMS[i]}deg`, "--fr": `${AIMS[i] > 0 ? -70 : 70}deg` })} />
            <span className={css.ess_stars}>
                <Pieces count={5} className={css.ess_star} />
            </span>
            <EndTeam end={end} className={css.ess_team} />
            <div className={css.ess_podium}>
                <span className={css.ess_top} aria-hidden="true" />
                <EndSets end={end} className={css.ess_sets} />
                <EndLine end={end} className={css.ess_line} />
            </div>
        </div>
    </EndScene>
);
