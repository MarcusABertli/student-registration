import { BrowserRouter, Route, Routes } from "react-router-dom";
import { MotionConfig } from "framer-motion";
import ParticleBackground from "./components/ParticleBackground";
import ScrollProgress from "./components/ScrollProgress";
import HomePage from "./pages/HomePage";
import TicketPage from "./pages/TicketPage";

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <ScrollProgress />
        <ParticleBackground />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/ticket/:ticketId" element={<TicketPage />} />
        </Routes>
      </BrowserRouter>
    </MotionConfig>
  );
}
