import { Route, Routes } from "react-router-dom";
import { useGlobalTips } from "../SpecialModePage/logic/useGlobalTips.js";
import PlayersPage from "./PlayersPage.jsx";
import PlayerPage from "./PlayerPage.jsx";
import MyProfilePage from "./MyProfilePage.jsx";

export default function PlayersRoutes() {
    useGlobalTips();

    return (
        <Routes>
            <Route index element={<PlayersPage />} />
            <Route path="me/:tab?" element={<MyProfilePage />} />
            <Route path=":slug" element={<PlayerPage />} />
            <Route path="*" element={<PlayersPage />} />
        </Routes>
    );
}
