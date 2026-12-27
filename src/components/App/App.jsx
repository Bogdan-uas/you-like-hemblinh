import { Suspense, lazy } from "react";
import { Routes, Route } from "react-router-dom";
import HomePage from "../../pages/HomePage/HomePage";
import Loader from '../Loader/Loader';
import Layout from '../Layout/Layout'
import GetOutPage from "../../pages/GetOutPage/GetOutPage";
import GamblingPage from '../../pages/GamblingPage/GamblingPage'
import SpecialModePage from "../../pages/SpecialModePage/SpecialModePage.jsx";
import SpecialModeInfoPage from '../../pages/SpecialModeInfoPage/SpecialModeInfoPage'
import PrivacyPage from '../../pages/PrivacyPage/PrivacyPage.jsx'
import GameShell from "../GameShell/GameShell.jsx";
import AccountShell from "../../cloud/AccountShell.jsx";

import AppToaster from "./AppToaster.jsx";
import SmoothPage from "../PageScrollbar/SmoothPage.jsx";
import { TabTitle } from "../TabTitle/tabTitle.js";
import PageScrollbar from "../PageScrollbar/PageScrollbar.jsx";
import FestiveLayer from "../../festive/FestiveLayer.jsx";

const PlayersRoutes = lazy(() => import("../../pages/PlayersPage/PlayersRoutes.jsx"));
const AdminPage = lazy(() => import("../../pages/AdminPage/AdminPage.jsx"));

function App() {
  return (
    <>
      <TabTitle />
      <AppToaster />
      <PageScrollbar />
      <FestiveLayer />
      <Suspense fallback={<Loader />}>
        <AccountShell>
          <SmoothPage />
          <Layout>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/get-out" element={<GetOutPage />} />
              <Route element={<GameShell />}>
                <Route path="/special-mode" element={<SpecialModePage />} />
                <Route path="/gambling" element={<GamblingPage />} />
              </Route>
              <Route path="/special-mode-info" element={<SpecialModeInfoPage />} />
              <Route path="/players/*" element={<PlayersRoutes />} />
              <Route path="/admin/:tab?/:id?" element={<AdminPage />} />
              <Route path="/privacy" element={<PrivacyPage />} />
              <Route path="*" element={<HomePage />} />
            </Routes>
          </Layout>
        </AccountShell>
      </Suspense>
    </>
  )
};

export default App;
