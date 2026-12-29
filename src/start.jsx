import { Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from "react-router-dom";
import App from './components/App/App'
import { pressMotion, releaseMotion } from './pressMotion.js'
import { noteErrors } from './errorNotes.js'
import { keepSaveInBrowser } from './cloud/account.js'
import { holdTabLock } from './cloud/openTab.js'
import { hasPendingRestore, runPendingRestore } from './cloud/restore.js'
import RestoreScreen from './cloud/RestoreScreen.jsx'
import { installStorageGuard, preloadPageState } from './pages/SpecialModePage/logic/pageStateStore.js'

noteErrors();
installStorageGuard();
holdTabLock();

const pressTarget = (event) => {
  const element = event.target.closest?.("button:not(:disabled), [role=button], a[class*=button]");
  return element && !element.closest("[data-no-press]") ? element : null;
};
let pressedElement = null;
const pressDown = (element) => {
  if (!element) return;
  releasePress();
  pressMotion(element);
  pressedElement = element;
};
const releasePress = () => {
  const element = pressedElement;
  if (!element) return;
  pressedElement = null;
  releaseMotion(element);
};
document.addEventListener("pointerdown", (event) => {
  if (event.button === 0) pressDown(pressTarget(event));
}, true);
["pointerup", "pointercancel"].forEach((type) => document.addEventListener(type, releasePress, true));
window.addEventListener("blur", releasePress);
document.addEventListener("keydown", (event) => {
  if ((event.key === "Enter" || event.key === " ") && !event.repeat) pressDown(pressTarget(event));
}, true);
document.addEventListener("keyup", (event) => {
  if (event.key === "Enter" || event.key === " ") releasePress();
}, true);

let rubberResizeTimer = null;
window.addEventListener("resize", () => {
  document.documentElement.classList.add("rubber-resizing");
  clearTimeout(rubberResizeTimer);
  rubberResizeTimer = setTimeout(() => document.documentElement.classList.remove("rubber-resizing"), 200);
});

const startApp = (root) =>
  preloadPageState().finally(() => {
    root.render(
      <BrowserRouter>
        <Suspense fallback={null}>
          <App />
        </Suspense>
      </BrowserRouter>
    );
    keepSaveInBrowser();
  });

const loadPendingSave = async (root) => {
  root.render(<RestoreScreen />);
  try {
    await runPendingRestore((step) => root.render(<RestoreScreen {...step} />));
    window.location.reload();
  } catch (error) {
    console.error("The save couldn't be loaded:", error);
    root.render(<RestoreScreen failed />);
  }
};

const root = createRoot(document.getElementById('root'));
if (hasPendingRestore()) loadPendingSave(root);
else startApp(root);
