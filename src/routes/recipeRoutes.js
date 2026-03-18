const express = require("express");
const router = express.Router();
const controller = require("../controllers/recipeController");
const upload = require("../middlewares/upload");
const { createRecipe } = controller;

router.get("/recipes", controller.getRecipes);
router.get("/recipes/search", controller.searchRecipes);
router.get("/recipes/:id", controller.getRecipeDetail);
router.post("/", upload.single("image"), createRecipe);

module.exports = router;