import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import SAFEs from './pages/SAFEs';
import CapTable from './pages/CapTable';
import FundingRounds from './pages/FundingRounds';
import Calculators from './pages/Calculators';
import Templates from './pages/Templates';
import Guides from './pages/Guides';

function App() {
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/safes" element={<SAFEs />} />
          <Route path="/cap-table" element={<CapTable />} />
          <Route path="/funding-rounds" element={<FundingRounds />} />
          <Route path="/calculators" element={<Calculators />} />
          <Route path="/templates" element={<Templates />} />
          <Route path="/guides" element={<Guides />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}

export default App;
