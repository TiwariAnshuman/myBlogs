
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import SectionHeading from "../ui/SectionHeading";
import ApiStatus from "../ui/ApiStatus";
import { getApiErrorMessage, getCategories } from "../../api";

function CategorySection() {
  const [retryCount, setRetryCount] = useState(0);
  const [categoryState, setCategoryState] = useState({
    loading: true,
    categories: [],
    error: null,
  });

  useEffect(() => {
    let active = true;

    getCategories()
      .then((categories) => {
        if (active) {
          setCategoryState({
            loading: false,
            categories: categories.filter((category) => category.isActive),
            error: null,
          });
        }
      })
      .catch((error) => {
        if (active) {
          setCategoryState({
            loading: false,
            categories: [],
            error: getApiErrorMessage(
              error,
              "Could not load categories."
            ),
          });
        }
      });

    return () => {
      active = false;
    };
  }, [retryCount]);

  function retryCategories() {
    setCategoryState({ loading: true, categories: [], error: null });
    setRetryCount((count) => count + 1);
  }

  return (
    <section className="bg-[#EEEAE2] py-20">

      <div className="max-w-7xl mx-auto px-6 md:px-10">

        <SectionHeading
          title="Explore by Interest"
          description="Different subjects, one curious mind."
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-12">
          <div className="sm:col-span-2">
            <ApiStatus
              loading={categoryState.loading}
              error={categoryState.error}
              onRetry={retryCategories}
              loadingMessage="Loading categories..."
            />
          </div>

          {!categoryState.loading &&
            !categoryState.error &&
            (categoryState.categories.length > 0 ? (
              categoryState.categories.map((category, index) => (
                <Link
                  key={category._id}
                  to={`/category/${category.slug}`}
                  className="group flex items-center justify-between py-7 border-b border-[#D9D3C9]"
                >
                  <div className="flex items-start gap-5">
                    <span className="text-xs text-accent pt-2">
                      {String(index + 1).padStart(2, "0")}
                    </span>

                    <div>
                      <h3 className="font-serif text-2xl md:text-3xl group-hover:text-accent transition">
                        {category.name}
                      </h3>

                      <p className="text-sm text-muted mt-2">
                        {category.description ||
                          `Explore articles filed under ${category.name}.`}
                      </p>
                    </div>
                  </div>

                  <ArrowUpRight className="text-muted group-hover:text-accent transition" />
                </Link>
              ))
            ) : (
              <p className="sm:col-span-2 py-8 text-muted">
                No active categories yet.
              </p>
            ))}
        </div>

      </div>

    </section>
  );
}

export default CategorySection;
