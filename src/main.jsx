import { Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from "react-router-dom";
import './index.css'
import App from './components/App/App'
import { pressMotion, releaseMotion } from './pressMotion.js'
import { installStorageGuard, preloadPageState } from './pages/SpecialModePage/logic/pageStateStore.js'

installStorageGuard();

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

preloadPageState().finally(() => {
  createRoot(document.getElementById('root')).render(
    <BrowserRouter>
      <Suspense fallback={null}>
        <App />
      </Suspense>
    </BrowserRouter>
  );
});
