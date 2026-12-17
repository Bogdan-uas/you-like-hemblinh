export const MATCH_POINT = "MATCH POINT!!!";

const KNOCKOUT_POINTS = {
    ro32: "ROUND OF 16 POINT!!!",
    r16: "QUARTERFINAL POINT!!!",
    ro16: "QUARTERFINAL POINT!!!",
    po: "QUARTERFINAL POINT!!!",
    qf: "SEMIFINAL POINT!!!",
    sf: "GRAND FINAL POINT!!!",
    tp: "THIRD PLACE POINT!!!",
    thirdPlace: "THIRD PLACE POINT!!!",
    gf: "CHAMPIONSHIP POINT!!!",
};

const PBS_POINTS = { ...KNOCKOUT_POINTS, ro32: "STAGE II POINT!!!", ro16: "FINALS POINT!!!" };

export const knockoutPointLabelOf = (stage, overrides = {}) => overrides[stage] ?? KNOCKOUT_POINTS[stage] ?? MATCH_POINT;

export const playoffsPointLabelOf = (stage, kind = null) => (kind === "pbs" ? PBS_POINTS : KNOCKOUT_POINTS)[stage] ?? MATCH_POINT;
