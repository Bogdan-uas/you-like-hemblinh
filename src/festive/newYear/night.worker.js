import { playNight } from "./nightStage.js";

let night = null;

self.onmessage = ({ data }) => {
    if (data.resize) night?.resize(data.resize);
    else if (data.tap) night?.tap(...data.tap);
    else if (data.point) night?.point(...data.point);
    else if (data.keepOff) night?.keepOff(...data.keepOff);
    else night = playNight(data);
};
