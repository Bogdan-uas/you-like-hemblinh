import { Toaster } from "react-hot-toast";
import { AppToast } from "./AppToast.jsx";
import { useModalPresence } from "./useModalPresence.js";

export default function AppToaster() {
  const isModalOpen = useModalPresence();

  return (
    <Toaster
      position={isModalOpen ? "bottom-right" : "top-center"}
      reverseOrder={false}
      gutter={10}
      containerStyle={isModalOpen ? { bottom: 24, right: 24 } : undefined}
    >
      {(t) => <AppToast t={t} />}
    </Toaster>
  );
}
