import React, { useState } from "react";
import axios from "axios";
import "./AddVehicle.css";

const AddVehicle = () => {
  const [formData, setFormData] = useState({
    name: "",
    capacityKg: "",
    tyres: "",
  });
  const [message, setMessage] = useState("");

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post(
        "http://localhost:5000/api/vehicles",
        formData
      );
      setMessage("Vehicle added successfully!");
      setFormData({ name: "", capacityKg: "", tyres: "" });
    } catch (err) {
      setMessage(
        "Error: " + (err.response?.data?.error || "Something went wrong")
      );
    }
  };

  return (
    <div className="vehicle-container">
  <h2 className="vehicle-title">Add New Vehicle</h2>

  <form onSubmit={handleSubmit} className="vehicle-form">
    <div className="form-grid">
      <div className="form-group">
        <label htmlFor="name">Vehicle Name</label>
        <input
          id="name"
          name="name"
          placeholder="Name"
          value={formData.name}
          onChange={handleChange}
          required
        />
      </div>

      <div className="form-group">
        <label htmlFor="capacityKg">Capacity (KG)</label>
        <input
          id="capacityKg"
          name="capacityKg"
          type="number"
          placeholder="Capacity (KG)"
          value={formData.capacityKg}
          onChange={handleChange}
          required
        />
      </div>

      <div className="form-group">
        <label htmlFor="tyres">Tyres</label>
        <input
          id="tyres"
          name="tyres"
          type="number"
          placeholder="Tyres"
          value={formData.tyres}
          onChange={handleChange}
          required
        />
      </div>

      <div className="form-actions">
        <button type="submit" className="btn-add">
          Add Vehicle
        </button>
      </div>
    </div>
  </form>

  {message && <p className="message">{message}</p>}
</div>


  );
};

export default AddVehicle;
