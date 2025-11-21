const express = require("express");
const cors = require("cors");   
require("dotenv").config();
const  sequelize  = require("./config/db");
const studentRoutes = require("./routes/Student");
const EducationRoutes = require("./routes/Education");
const CityRoutes = require("./routes/City");
const app = express();

app.use(cors()); 
app.use(express.json());
app.use(express.urlencoded({ extended: true }));



app.use("/students", studentRoutes);
app.use('/education', EducationRoutes);

// health check
app.get("/", (req, res) => res.json({ status: "ok" }));

// global error handler
app.use((err, req, res, next) => {
  console.error("Unhandled error:", err);
  res.status(500).json({ message: err.message || "Internal server error" });
  next();
});


const PORT = process.env.PORT;
(async () => {
  try {
    await sequelize.authenticate();
    console.log("Database connected.");
    await sequelize.sync({ alter: true }); 
    app.listen(PORT, () => console.log(`Server started on port ${PORT}`));
  } catch (err) {
    console.error("Failed to start server:", err);
    process.exit(1);
  }
})();
