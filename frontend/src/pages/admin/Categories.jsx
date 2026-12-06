import TaxonomyManager from "../../components/admin/TaxonomyManager.jsx";
import {
  createCategory,
  deleteCategory,
  getCategories,
  updateCategory,
} from "../../services/categoryService.js";

function Categories() {
  return (
    <TaxonomyManager
      kind="category"
      title="Categories"
      description="Group stories into a small, thoughtful set of subjects."
      loadItems={getCategories}
      createItem={createCategory}
      updateItem={updateCategory}
      deleteItem={deleteCategory}
    />
  );
}

export default Categories;
