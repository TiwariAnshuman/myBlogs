import TaxonomyManager from "../../components/admin/TaxonomyManager.jsx";
import {
  createTag,
  deleteTag,
  getTags,
  updateTag,
} from "../../services/tagService.js";

function Tags() {
  return (
    <TaxonomyManager
      kind="tag"
      title="Tags"
      description="Use a few precise labels to make related stories easier to explore."
      loadItems={getTags}
      createItem={createTag}
      updateItem={updateTag}
      deleteItem={deleteTag}
    />
  );
}

export default Tags;
