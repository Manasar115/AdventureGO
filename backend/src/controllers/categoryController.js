const prisma = require("../lib");

// =========================
// GET ALL CATEGORIES
// =========================
const getCategories = async (req, res) => {
  try {
    const categories = await prisma.category.findMany({
      orderBy: {
        name: "asc"
      }
    });

    return res.status(200).json({
      categories: categories.map((category) => ({
        ...category,
        id: category.id.toString()
      }))
    });

  } catch (error) {
    console.error("Get categories error:", error);

    return res.status(500).json({
      message: "Internal server error"
    });
  }
};

// =========================
// GET CATEGORY BY ID
// =========================
const getCategoryById = async (req, res) => {
  try {
    const { id } = req.params;

    const category = await prisma.category.findUnique({
      where: {
        id: BigInt(id)
      }
    });

    if (!category) {
      return res.status(404).json({
        message: "Category not found"
      });
    }

    return res.status(200).json({
      category: {
        ...category,
        id: category.id.toString()
      }
    });

  } catch (error) {
    console.error("Get category error:", error);

    return res.status(500).json({
      message: "Internal server error"
    });
  }
};

// =========================
// CREATE CATEGORY
// =========================
const createCategory = async (req, res) => {
  try {
    const { name, description } = req.body || {};

    if (!name) {
      return res.status(400).json({
        message: "Category name is required"
      });
    }

    const existingCategory = await prisma.category.findUnique({
      where: {
        name
      }
    });

    if (existingCategory) {
      return res.status(409).json({
        message: "Category already exists"
      });
    }

    const category = await prisma.category.create({
      data: {
        name,
        description: description || null
      }
    });

    return res.status(201).json({
      message: "Category created successfully",
      category: {
        ...category,
        id: category.id.toString()
      }
    });

  } catch (error) {
    console.error("Create category error:", error);

    return res.status(500).json({
      message: "Internal server error"
    });
  }
};

// =========================
// UPDATE CATEGORY
// =========================
const updateCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description } = req.body || {};

    const existingCategory = await prisma.category.findUnique({
      where: {
        id: BigInt(id)
      }
    });

    if (!existingCategory) {
      return res.status(404).json({
        message: "Category not found"
      });
    }

    const category = await prisma.category.update({
      where: {
        id: BigInt(id)
      },
      data: {
        ...(name !== undefined && { name }),
        ...(description !== undefined && { description })
      }
    });

    return res.status(200).json({
      message: "Category updated successfully",
      category: {
        ...category,
        id: category.id.toString()
      }
    });

  } catch (error) {
    console.error("Update category error:", error);

    return res.status(500).json({
      message: "Internal server error"
    });
  }
};

// =========================
// DELETE CATEGORY
// =========================

const deleteCategory = async (req, res) => {
  try {
    const id = BigInt(req.params.id);

    // 1. Check whether the category exists
    const existingCategory = await prisma.category.findUnique({
      where: { id: id },
    });

    if (!existingCategory) {
      return res.status(404).json({
        message: "Category not found",
      });
    }

    // 2. Count activities linked to this category
    const activitiesCount = await prisma.activity.count({
      where: { categoryId: id },
    });

    // 3. Stop deletion if activities are linked
    if (activitiesCount > 0) {
      return res.status(400).json({
        message:
          "Cannot delete this category because " +
          activitiesCount +
          " activities are linked to it. Reassign or delete those activities first.",
      });
    }

    // 4. Delete the category
    await prisma.category.delete({
      where: { id: id },
    });

    return res.status(200).json({
      message: "Category deleted successfully",
    });
  } catch (error) {
    console.error("Delete category error:", error);

    if (error instanceof SyntaxError) {
      return res.status(400).json({
        message: "Invalid category ID",
      });
    }

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};


// =========================
// EXPORT
// =========================
module.exports = {
  getCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory
};