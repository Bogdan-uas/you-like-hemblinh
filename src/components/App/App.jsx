import { Suspense } from "react";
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
import PageScrollbar from "../PageScrollbar/PageScrollbar.jsx";
import FestiveLayer from "../../festive/FestiveLayer.jsx";

function App() {
  return (
    <>
      <AppToaster />
      <PageScrollbar />
      <FestiveLayer />
      <Suspense fallback={<Loader />}>
        <AccountShell>
          <Layout>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/get-out" element={<GetOutPage />} />
              <Route element={<GameShell />}>
                <Route path="/special-mode" element={<SpecialModePage />} />
                <Route path="/gambling" element={<GamblingPage />} />
              </Route>
              <Route path="/special-mode-info" element={<SpecialModeInfoPage />} />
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
