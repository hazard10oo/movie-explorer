// movies that are not released yet, most popular first
export function upcomingPath() {
  const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
  return `discover/movie?sort_by=popularity.desc&primary_release_date.gte=${tomorrow}`;
}
