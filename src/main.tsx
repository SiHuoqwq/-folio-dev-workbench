import { createRoot } from "react-dom/client";
import "@fontsource/bricolage-grotesque/700.css";
import "@fontsource/ibm-plex-mono/500.css";
import "@fontsource/source-sans-3/400.css";
import { App } from "./app/App";
import "./styles/global.css";
createRoot(document.getElementById("root")!).render(<App />);
