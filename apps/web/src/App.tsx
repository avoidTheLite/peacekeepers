import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { LobbyPage } from './features/lobby/LobbyPage.tsx';
import { GamePage } from './features/game/GamePage.tsx';
import { FacilitatorPage } from './features/facilitator/FacilitatorPage.tsx';

export const App = (): React.JSX.Element => (
  <BrowserRouter>
    <Routes>
      <Route path="/" element={<LobbyPage />} />
      <Route path="/play/:sessionId" element={<GamePage />} />
      <Route path="/facilitate/:sessionId" element={<FacilitatorPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  </BrowserRouter>
);
