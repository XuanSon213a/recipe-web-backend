const service = require("../services/recipeService");
const db = require("../data/db");
exports.getRecipes = async (req, res, next) => {
  try {
    const { page, limit, cuisine } = req.query;

    const data = await service.getRecipes({
      page: Number(page) || 1,
      limit: Number(limit) || 10,
      cuisine,
    });

    res.json(data);
  } catch (err) {
    next(err);
  }
};

exports.getRecipeDetail = async (req, res, next) => {
  try {
    const data = await service.getRecipeById(req.params.id);
    res.json(data);
  } catch (err) {
    next(err);
  }
};

exports.searchRecipes = async (req, res, next) => {
  try {
    const data = await service.searchRecipes(req.query.ingredient);
    res.json(data);
  } catch (err) {
    next(err);
  }
};

exports.createRecipe = async (req, res) => {
  try {
    const { title, description, cuisine, ingredients, instructions } = req.body;
    const image = req.file ? req.file.filename : null;

    let parsedIngredients = [];
    if (typeof ingredients === "string") {
      parsedIngredients = ingredients
        .split("\n")
        .map(line => {
          const [name, quantity] = line.split("-").map(s => s.trim());
          if (name) return { name, quantity: quantity || "" };
        })
        .filter(Boolean);
    } else if (Array.isArray(ingredients)) {
      parsedIngredients = ingredients;
    }

    let parsedInstructions = [];
    if (typeof instructions === "string") {
      parsedInstructions = instructions
        .split("\n")
        .map(line => line.trim())
        .filter(line => line.length > 0);
    } else if (Array.isArray(instructions)) {
      parsedInstructions = instructions;
    }

    const [recipeResult] = await db.execute(
      `INSERT INTO recipes (title, description, image_url, cuisine) VALUES (?, ?, ?, ?)`,
      [title, description || '', image, cuisine]
    );
    const recipeId = recipeResult.insertId;

    if (parsedIngredients.length > 0) {
      for (const ing of parsedIngredients) {
        const [ingredientRows] = await db.execute(
          `SELECT id FROM ingredients WHERE name = ?`,
          [ing.name]
        );
        let ingredientId;
        if (ingredientRows.length > 0) {
          ingredientId = ingredientRows[0].id;
        } else {
          const [ingredientResult] = await db.execute(
            `INSERT INTO ingredients (name) VALUES (?)`,
            [ing.name]
          );
          ingredientId = ingredientResult.insertId;
        }
        await db.execute(
          `INSERT INTO recipe_ingredients (recipe_id, ingredient_id, quantity) VALUES (?, ?, ?)`,
          [recipeId, ingredientId, ing.quantity || '']
        );
      }
    }

    if (parsedInstructions.length > 0) {
      for (let i = 0; i < parsedInstructions.length; i++) {
        await db.execute(
          `INSERT INTO instructions (recipe_id, step_number, description) VALUES (?, ?, ?)`,
          [recipeId, i + 1, parsedInstructions[i]]
        );
      }
    }

    const recipeDetail = await service.getRecipeById(recipeId);
    res.json({ message: "Recipe created", ...recipeDetail });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};