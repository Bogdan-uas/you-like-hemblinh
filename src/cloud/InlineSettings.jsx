import { use, useState } from "react";
import { SettingsPanel } from "../pages/SpecialModePage/components/SettingsPanel.jsx";
import { useSpecialModeSettings } from "../pages/SpecialModePage/logic/settings.js";
import { SettingsChangeContext } from "../components/GameShell/activeGame.js";

export function InlineSettings() {
    const [tab, setTab] = useState("account");
    const settings = useSpecialModeSettings();
    const onChange = use(SettingsChangeContext);
    return <SettingsPanel inline tab={tab} setTab={setTab} settings={settings} onChange={onChange} />;
}
