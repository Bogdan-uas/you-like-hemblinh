import { playNight } from "./nightStage.js";

let night = null;

self.onmessage = ({ data }) => {
    if (data.resize) night?.resize(data.resize);
    else night = playNight(data);
};
