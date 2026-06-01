// Helper to get cookie on the client side
function getCookie(name) {
  if (typeof document === "undefined") return null;
  const value = `; ${document.cookie}`;
  const parts = value.split(`; ${name}=`);
  if (parts.length === 2) return decodeURIComponent(parts.pop().split(';').shift());
  return null;
}

// Helper to set cookie on the client side
function setCookie(name, value, days = 90) {
  if (typeof document === "undefined") return;
  const expires = new Date(Date.now() + days * 24 * 60 * 60 * 1000).toUTCString();
  document.cookie = `${name}=${encodeURIComponent(value)}; expires=${expires}; path=/; SameSite=Lax`;
}

// Helper to delete cookie on the client side
function deleteCookie(name) {
  if (typeof document === "undefined") return;
  document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`;
}

export function getUser() {
  if (typeof window === "undefined") return null;
  try {
    const userStr = getCookie("cucinare_user");
    return userStr ? JSON.parse(userStr) : null;
  } catch {
    return null;
  }
}

export function setUser(user, token) {
  if (user) {
    setCookie("cucinare_user", JSON.stringify(user), 90);
  }
  if (token) {
    setCookie("cucinare_token", token, 90);
  }
}

export function getToken() {
  return getCookie("cucinare_token");
}

export function removeUser() {
  deleteCookie("cucinare_user");
  deleteCookie("cucinare_token");
}

export function getMyRecipes() {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem("cucinare_my_recipes") || "[]");
  } catch {
    return [];
  }
}

export function addMyRecipe(recipe) {
  const all = getMyRecipes();
  all.push(recipe);
  localStorage.setItem("cucinare_my_recipes", JSON.stringify(all));
}
