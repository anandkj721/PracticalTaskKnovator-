import React, { useState } from "react";
import axios from "axios";
import "./SearchBook.css";

const SearchBook = () => {
  const [searchData, setSearchData] = useState({
    capacityRequired: "",
    fromPincode: "",
    toPincode: "",
    startTime: "",
  });
  const [results, setResults] = useState([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSearchChange = (e) => {
    setSearchData({ ...searchData, [e.target.name]: e.target.value });
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await axios.get(
        "http://localhost:5000/api/vehicles/available",
        { params: searchData }
      );
      setResults(res.data);
      setMessage("");
    } catch (err) {
      setMessage(
        "Error searching: " + (err.response?.data?.error || "Try again")
      );
      setResults([]);
    }
    setLoading(false);
  };

  const handleBook = async (vehicleId) => {
    const bookData = {
      ...searchData,
      vehicleId,
      customerId: "hardcoded_cust123",
    }; 
    try {
      await axios.post("http://localhost:5000/api/bookings", bookData);
      setMessage("Booking successful!");
      setResults(results.filter((v) => v._id !== vehicleId)); // Remove from list
    } catch (err) {
      setMessage(
        "Booking failed: " + (err.response?.data?.error || "Unavailable")
      );
    }
  };

  return (
    <div className="search-container">
  <h2 className="search-title">Search & Book Vehicle</h2>

  <form onSubmit={handleSearch} className="search-form">
    <div className="form-grid">
      <div className="form-group">
        <label htmlFor="capacityRequired">Enter Capacity Required (KG)</label>
        <input
          id="capacityRequired"
          name="capacityRequired"
          type="number"
          placeholder="Capacity Required (KG)"
          value={searchData.capacityRequired}
          onChange={handleSearchChange}
          required
        />
      </div>

      <div className="form-group">
        <label htmlFor="fromPincode">Enter From Pincode</label>
        <input
          id="fromPincode"
          name="fromPincode"
          placeholder="From Pincode"
          value={searchData.fromPincode}
          onChange={handleSearchChange}
          required
        />
      </div>

      <div className="form-group">
        <label htmlFor="toPincode">Enter To Pincode</label>
        <input
          id="toPincode"
          name="toPincode"
          placeholder="To Pincode"
          value={searchData.toPincode}
          onChange={handleSearchChange}
          required
        />
      </div>

      <div className="form-group">
        <label htmlFor="startTime">Select Start Time</label>
        <input
          id="startTime"
          name="startTime"
          type="datetime-local"
          value={searchData.startTime}
          onChange={handleSearchChange}
          required
        />
      </div>

      <div className="form-actions">
        <button type="submit" className="btn-search" disabled={loading}>
          {loading ? "Searching..." : "Search Availability"}
        </button>
      </div>
    </div>
  </form>

  {results.length > 0 && (
    <div className="results">
  <h3>Available Vehicles:</h3>

  
  <div className="vehicle-grid">
    {results.map((vehicle) => (
      <div key={vehicle._id} className="vehicle-card">
        <p><strong>Name:</strong> {vehicle.name}</p>
        <p><strong>Capacity:</strong> {vehicle.capacityKg} KG</p>
        <p><strong>Tyres:</strong> {vehicle.tyres}</p>
        <p><strong>Estimated Duration:</strong> {vehicle.estimatedRideDurationHours} hours</p>
        <button onClick={() => handleBook(vehicle._id)}>Book Now</button>
      </div>
    ))}
  </div>
</div>
  )}

  {message && <p className="message">{message}</p>}
</div>

  );
};

export default SearchBook;
