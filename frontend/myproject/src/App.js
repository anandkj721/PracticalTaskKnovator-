import logo from './logo.svg';
import './App.css';

import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import AddVehicle from './components/AddVehicle';
import SearchBook from './components/SearchBook';

function App() {
  return (
    <Router>
      <div style={{ padding: '20px',alignItems:'center' }}>
        <nav 
        style={{
                marginBottom: "20px",
                display: "flex",
                justifyContent: "center",
                gap: "20px",
                fontWeight: "500",
          }}
        >
          <Link to="/add-vehicle">Add Vehicle</Link> | <Link to="/search">Search & Book</Link>
        </nav>
        <Routes>
          <Route path="/add-vehicle" element={<AddVehicle />} />
          <Route path="/search" element={<SearchBook />} />
          <Route path="/" element={<h1>Welcome to FleetLink</h1>} />
        </Routes>
      </div>
    </Router>
  );
}
export default App;
