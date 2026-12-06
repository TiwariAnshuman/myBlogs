import { apiClient } from "./api.js";

let dashboardOverviewRequest;

async function getAdminArticleList(params) {
  const response = await apiClient.get("/admin/articles", { params });
  return response.data.data;
}

export function getDashboardOverview() {
  if (!dashboardOverviewRequest) {
    dashboardOverviewRequest = Promise.all([
      getAdminArticleList({ page: 1, limit: 5, status: "all" }),
      getAdminArticleList({ page: 1, limit: 1, status: "published" }),
      getAdminArticleList({ page: 1, limit: 1, status: "draft" }),
      apiClient.get("/categories"),
    ])
      .then(
        ([
          allArticles,
          publishedArticles,
          draftArticles,
          categoriesResponse,
        ]) => {
          const categories = categoriesResponse.data.data.categories;

          return {
            stats: {
              articles: allArticles.pagination.total,
              published: publishedArticles.pagination.total,
              drafts: draftArticles.pagination.total,
              categories: categories.length,
            },
            recentArticles: allArticles.articles,
          };
        }
      )
      .finally(() => {
        dashboardOverviewRequest = undefined;
      });
  }

  return dashboardOverviewRequest;
}
