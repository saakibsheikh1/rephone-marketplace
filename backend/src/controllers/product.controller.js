import {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct
} from "../services/product.service.js";

import {
  productSchema
} from "../validators/product.validator.js";

export async function listProducts(req, res, next) {
  try {
    let products = await getAllProducts();

    const { brand, condition, search } = req.query;

    if (typeof brand === "string" && brand !== "All Brands") {
      products = products.filter(
        p => p.brand.toLowerCase() === brand.toLowerCase()
      );
    }

    if (typeof condition === "string" &&
        condition !== "All Conditions") {
      products = products.filter(
        p => p.condition.toLowerCase() === condition.toLowerCase()
      );
    }

    if (typeof search === "string") {
      const query = search.toLowerCase();

      products = products.filter(
        p => `${p.name} ${p.brand} ${p.storage}`
          .toLowerCase()
          .includes(query)
      );
    }

    res.json({
      success: true,
      count: products.length,
      products
    });

  } catch (error) {
    next(error);
  }
}

export async function getProduct(req, res, next) {
  try {
    const product = await getProductById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found"
      });
    }

    res.json({
      success: true,
      product
    });

  } catch (error) {
    next(error);
  }
}

export async function addProduct(req, res, next) {
  try {
    const validation = productSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid product data",
        errors: validation.error.issues
      });
    }

    const product = await createProduct(validation.data);

    res.status(201).json({
      success: true,
      message: "Product created successfully",
      product
    });

  } catch (error) {
    next(error);
  }
}

export async function editProduct(req, res, next) {
  try {
    const validation = productSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid product data",
        errors: validation.error.issues
      });
    }

    const product = await updateProduct(
      req.params.id,
      validation.data
    );

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found"
      });
    }

    res.json({
      success: true,
      message: "Product updated successfully",
      product
    });

  } catch (error) {
    next(error);
  }
}

export async function removeProduct(req, res, next) {
  try {
    const deleted = await deleteProduct(req.params.id);

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: "Product not found"
      });
    }

    res.json({
      success: true,
      message: "Product deleted successfully"
    });

  } catch (error) {
    next(error);
  }
}
