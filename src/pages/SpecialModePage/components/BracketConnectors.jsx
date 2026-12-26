import { ConnectorLines } from "./ConnectorLines.jsx";
import { buildConnectorPath } from "../logic/bracketConnectors.js";

const ROW_Y = [0.25, 0.75];

const measureBracket = (links) => (container, box) => {
    const drafts = [];

    links.forEach(({ from, to, toY = 0.5, reverse = false }) => {
        const a = container.querySelector(`[data-bracket-rect="${from}"]`);
        const b = container.querySelector(`[data-bracket-rect="${to}"]`);
        if (!a || !b) return;

        const { winner, winnerColor, matchKey } = a.dataset;
        const rows = [...b.querySelectorAll("[data-row-team]")].map((row) => row.dataset.rowTeam);
        const row = winner ? rows.indexOf(winner) : -1;
        const isElsewhere = rows.length === 2 && rows.every(Boolean) && row < 0;

        const ra = box(a);
        const rb = box(b);

        drafts.push({
            id: `${from}>${to}`,
            to,
            matchKey,
            color: winner && !isElsewhere ? winnerColor : null,
            x1: Math.round((reverse ? ra.left : ra.right) * 2) / 2,
            y1: Math.round(ra.top + ra.height / 2),
            startY: +(ra.top + ra.height / 2).toFixed(1),
            x2: Math.round((reverse ? rb.right : rb.left) * 2) / 2,
            centerY: Math.round(rb.top + rb.height / 2),
            y2: Math.round(rb.top + rb.height * (ROW_Y[row] ?? toY)),
        });
    });

    return drafts.map(({ centerY, ...line }) => {
        const base = { id: line.id, matchKey: line.matchKey, color: line.color };
        const middle = (line.x1 + line.x2) / 2;
        const side = Math.sign(line.x2 - line.x1);
        const pathOf = (turnX) => buildConnectorPath(line.x1, line.startY, line.x2, line.y2, 17, turnX - middle);
        const pair = drafts.filter((other) => other.to === line.to);

        if (pair.length !== 2) return { ...base, d: pathOf(middle) };

        const other = pair.find((item) => item.id !== line.id);
        const isSameSide = (line.y1 - centerY) * (other.y1 - centerY) > 0;
        const isFarther = Math.abs(line.y1 - centerY) > Math.abs(other.y1 - centerY);
        return { ...base, d: pathOf(middle + (isSameSide ? (isFarther ? 6 : -6) * side : 0)) };
    });
};

export const BracketConnectors = ({ links }) => <ConnectorLines measureLines={measureBracket(links)} />;
