const db = require("../data/db");

exports.getRecipes = async ({ page = 1, limit = 10, cuisine }) => {
  const offset = (page - 1) * limit;

  let sql = "SELECT * FROM recipes";
  let countSql = "SELECT COUNT(*) as total FROM recipes";
  let params = [];

  if (cuisine) {
    sql += " WHERE cuisine = ?";
    countSql += " WHERE cuisine = ?";
    params.push(cuisine);
  }

  sql += " LIMIT ? OFFSET ?";
  params.push(Number(limit), Number(offset));

  const [rows] = await db.query(sql, params);
  const [[{ total }]] = await db.query(countSql, cuisine ? [cuisine] : []);

  return {
    data: rows,
    pagination: {
      page: Number(page),
      limit: Number(limit),
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

exports.getRecipeById = async (id) => {
  const [[recipe]] = await db.query(
    "SELECT * FROM recipes WHERE id = ?",
    [id]
  );

  const [ingredients] = await db.query(
    `SELECT i.name, ri.quantity
     FROM recipe_ingredients ri
     JOIN ingredients i ON ri.ingredient_id = i.id
     WHERE ri.recipe_id = ?`,
    [id]
  );

  const [steps] = await db.query(
    `SELECT step_number, description
     FROM instructions
     WHERE recipe_id = ?
     ORDER BY step_number`,
    [id]
  );

  return { recipe, ingredients, steps };
};

exports.searchRecipes = async (ingredient) => {
  const [rows] = await db.query(
    `SELECT DISTINCT r.*
     FROM recipes r
     JOIN recipe_ingredients ri ON r.id = ri.recipe_id
     JOIN ingredients i ON ri.ingredient_id = i.id
     WHERE i.name LIKE ?`,
    [`%${ingredient}%`]
  );

  return rows;
};