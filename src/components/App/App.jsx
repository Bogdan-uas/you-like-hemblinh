import { Suspense, lazy } from "react";
import { Navigate, Routes, Route } from "react-router-dom";
import HomePage from "../../pages/HomePage/HomePage";
import Loader from '../Loader/Loader';
import Layout from '../Layout/Layout'
import GetOutPage from "../../pages/GetOutPage/GetOutPage";
import GamblingPage from '../../pages/GamblingPage/GamblingPage'
import SpecialModePage from "../../pages/SpecialModePage/SpecialModePage.jsx";
import SpecialModeInfoPage from '../../pages/SpecialModeInfoPage/SpecialModeInfoPage'
import { hasPageTexts, language, loadPageTexts } from '../../i18n/language.js'
import PrivacyPage from '../../pages/PrivacyPage/PrivacyPage.jsx'
import GameShell from "../GameShell/GameShell.jsx";
import AccountShell from "../../cloud/AccountShell.jsx";

import AdminGate from "./AdminGate.jsx";
import AppToaster from "./AppToaster.jsx";
import SmoothPage from "../PageScrollbar/SmoothPage.jsx";
import { TabTitle } from "../TabTitle/tabTitle.js";
import PageScrollbar from "../PageScrollbar/PageScrollbar.jsx";
import FestiveLayer from "../../festive/FestiveLayer.jsx";
import NewYear from "../../festive/newYear/NewYear.jsx";
import { LanguageNote } from "../../i18n/LanguageNote.jsx";
import ReturnWatch from "../../pages/GetOutPage/ReturnWatch.jsx";

const PlayersRoutes = lazy(() => import("../../pages/PlayersPage/PlayersRoutes.jsx"));
const TranslatedInfoPage = lazy(() => loadPageTexts().then(() => ({ default: SpecialModeInfoPage })));
const EnglishInfoPage = () => (
  <div lang="en" style={{ display: "contents", "--capitalize": "capitalize" }}>
    <SpecialModeInfoPage />
  </div>
);
const ResetPasswordPage = lazy(() => import("../../pages/ResetPasswordPage/ResetPasswordPage.jsx"));

function App() {
  return (
    <>
      <TabTitle />
      <AppToaster />
      <PageScrollbar />
      <LanguageNote />
      <ReturnWatch />
      <FestiveLayer />
      <NewYear />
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
              <Route path="/special-mode-info" element={hasPageTexts ? <TranslatedInfoPage /> : language === "en" ? <SpecialModeInfoPage /> : <EnglishInfoPage />} />
              <Route path="/players/*" element={<PlayersRoutes />} />
              <Route path="/admin/:tab?/:id?" element={<AdminGate />} />
              <Route path="/admin/*" element={<Navigate to="/" replace />} />
              <Route path="/reset-password" element={<ResetPasswordPage />} />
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
