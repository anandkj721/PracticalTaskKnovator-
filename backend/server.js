const express = require("express");
require("dotenv").config();
const dbConnect = require("./config/database");

const app = express();
var cors = require("cors");
const PORT = process.env.PORT || 5000;

app.use(
  cors({
    origin: "*",
  })
);
// Middleware
app.use(express.json());



dbConnect();


const vehicleRoutes = require('./routes/vehicles');
const bookingRoutes = require('./routes/bookings');
app.use('/api/vehicles', vehicleRoutes);
app.use('/api/bookings', bookingRoutes);

// CORS Configuration
app.listen(PORT, () => {
  console.log(`THE SERVER IS UP AND RUNNING AT PORT ${PORT}`);
});


app.get("/", (req, res) => {
  res.send(`<h1>Backend is Running and this is '/' Route</h1>`);
});





// Routes add karenge baad mein

