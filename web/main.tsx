import { createRoot } from "react-dom/client";
import { BoardView } from "../app/page";
import "../app/globals.css";

createRoot(document.getElementById("board")!).render(<BoardView readOnly />);
