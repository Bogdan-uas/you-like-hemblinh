import { Cast, Enamel, Raise, Twin } from "./medalForge.jsx";
import { at, disc, fan, ray, ring } from "./medalGeometry.js";
import { poly, r1, starPoints } from "./trophyShapes.js";

const DIGITS = {
    1: "M37.5 43L48 33H55.5V66H63.5V75H36.5V66H45V46L40.5 50Z",
    2: "M34 47V40L41 33H59L66 40V51L50 66H66V75H34V64L55 46V42H45V47Z",
    3: "M34 40L41 33H59L66 40V49L62 53.8L66 59V68L59 75H41L34 68V60H45V66H55V58H45V50H55V42H45V46H34Z",
    4: "M49 33H61V57H67V66H61V75H51V66H33V57ZM51 45L43.5 57H51Z",
};

const spot = (point) => point.map(r1).join(" ");

const leafAt = (angle, reach) => `M${spot(at(35, angle + 7, 50, 54))}Q${spot(at(reach - 1, angle + 9, 50, 54))} ${spot(at(reach, angle - 9, 50, 54))}Q${spot(at(37, angle - 11, 50, 54))} ${spot(at(35, angle + 7, 50, 54))}Z`;

const Wreath = ({ angles }) => (
    <Cast>
        <Twin>
            {angles.map((angle) => (
                <path key={angle} d={leafAt(angle, 52)} />
            ))}
        </Twin>
    </Cast>
);

const Coin = ({ place }) => (
    <>
        <Cast d={disc(50, 54, 38.6)} />
        <Enamel d={ring(50, 54, 35.4, 32.4)} />
        <Raise d={disc(50, 54, 32.8)} fill="coin" />
        <Enamel fill="ink">
            <path d={DIGITS[place]} fillRule="evenodd" transform="translate(50 54) scale(1.2) translate(-50 -54)" />
        </Enamel>
    </>
);

const First = () => (
    <>
        <Cast d={fan(12, (a) => ray(50, 54, [[30, a - 9], [46, a], [30, a + 9]]), 15)} fill="field" />
        <Wreath angles={[52, 73, 94, 115, 136, 157]} />
        <Coin place={1} />
        <Cast d="M29 24L25 3L39 11L50 2L61 11L75 3L71 24Q50 17 29 24Z" />
        <Enamel d="M50 7L54.4 12.6L50 18L45.6 12.6Z" />
        <Raise d={[disc(36, 16.6, 2), disc(64, 16.6, 2)]} />
    </>
);

const Second = () => (
    <>
        <Wreath angles={[34, 55, 76, 97, 118, 139, 160]} />
        <Cast d={poly(starPoints(50, 15.4, 13.4, 5.8, 5))} fill="face" />
        <Coin place={2} />
    </>
);

const Third = () => (
    <>
        <Wreath angles={[92, 114, 136, 158]} />
        <Cast d="M50 2L60 13L74 13L70 28H30L26 13L40 13Z" />
        <Coin place={3} />
    </>
);

const Fourth = () => (
    <>
        <Cast d={[...fan(16, (a) => disc(...at(40, a, 50, 54), 5.6), 11.25), "M44 2H56L60 22H40Z"]} fill="field" />
        <Coin place={4} />
    </>
);

const PLACES = { 1: First, 2: Second, 3: Third, 4: Fourth };

export const PlaceArt = ({ place }) => {
    const Art = PLACES[place] ?? Fourth;
    return <Art />;
};

export const TierWinner = () => (
    <>
        <Cast d={fan(8, (a) => ray(50, 52, [[26, a - 15], [a % 90 ? 46 : 51, a], [26, a + 15]]))} fill="field" />
        <Cast d={fan(8, (a) => ray(50, 52, [[26, a - 9], [43, a], [26, a + 9]]), 22.5)} />
        <Cast d={disc(50, 52, 36)} />
        <Enamel d={ring(50, 52, 32.4, 28.6)} />
        <Raise d={disc(50, 52, 29.2)} fill="coin" />
        <Raise d={poly(starPoints(50, 53, 29, 13.2, 5))} fill="rim" />
        <Enamel d={poly(starPoints(50, 53, 23.4, 10.6, 5))} />
        <Raise d={poly(starPoints(50, 53, 10, 4.6, 5))} />
    </>
);
