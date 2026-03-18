const express = require("express");
const cors = require("cors");
const routes = require("./routes/recipeRoutes");
const errorHandler = require("./middlewares/error");

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api", routes);
app.use("/uploads", express.static("uploads"));
app.use(errorHandler);

module.exports = app;