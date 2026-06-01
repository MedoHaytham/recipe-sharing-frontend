import { getToken } from "./store";

const API_BASE = "https://recipe-sharing-backend-rl7e.onrender.com/api/v1";

async function request(path, options = {}) {
  const token = getToken();
  const headers = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const config = {
    ...options,
    headers,
    credentials: "include",
  };

  try {
    const res = await fetch(`${API_BASE}${path}`, config);
    
    // For 204 No Content
    if (res.status === 204) return null;

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.message || "Something went wrong");
    }
    return data;
  } catch (err) {
    console.error(`API Error on ${path}:`, err);
    throw err;
  }
}

export async function login(email, password) {
  const res = await request("/users/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
  // The response is usually { status: "success", token: "...", data: { user: {...} } }
  return { user: res.data.user, token: res.token };
}

export async function signup(name, email, password) {
  const res = await request("/users/signup", {
    method: "POST",
    body: JSON.stringify({ name, email, password, passwordConfirm: password }),
  });
  return { user: res.data.user, token: res.token };
}

export async function getCategories() {
  const res = await request("/categories");
  // Expected structure from factory: { status: "success", results: N, data: { data: [...] } }
  return res.data.data;
}

export async function getRecipes(categoryName = "") {
  let path = "/recipes";
  if (categoryName && categoryName !== "All") {
    // We can fetch via the nested route we built: /categories/:categoryName/recipes
    path = `/categories/${encodeURIComponent(categoryName)}/recipes`;
  }
  const res = await request(path);
  return res.data.data;
}

export async function getRecipe(id) {
  const res = await request(`/recipes/${id}`);
  return res.data.data;
}

export async function createRecipe(recipeData) {
  const res = await request("/recipes", {
    method: "POST",
    body: JSON.stringify(recipeData),
  });
  return res.data.data;
}

// ── User Profile APIs ──

export async function getMe() {
  const res = await request("/users/me");
  return res.data.data;
}

export async function updateMe(name, email) {
  const res = await request("/users/updateMe", {
    method: "PATCH",
    body: JSON.stringify({ name, email }),
  });
  return res.data.user;
}

export async function updateMyPassword(currentPassword, newPassword, confirmNewPassword) {
  const res = await request("/users/updateMyPassword", {
    method: "PATCH",
    body: JSON.stringify({ currentPassword, newPassword, confirmNewPassword }),
  });
  return { user: res.data.user, token: res.token };
}

export async function forgotPassword(email) {
  const res = await request("/users/forgotPassword", {
    method: "POST",
    body: JSON.stringify({ email }),
  });
  return res;
}

export async function resetPassword(resetToken, newPassword, confirmNewPassword) {
  const res = await request(`/users/resetPassword/${resetToken}`, {
    method: "PATCH",
    body: JSON.stringify({ newPassword, confirmNewPassword }),
  });
  return { user: res.data.user, token: res.token };
}

export async function deleteMe() {
  await request("/users/deleteMe", {
    method: "DELETE",
  });
}

export async function deleteMyRecipe(id) {
  await request(`/recipes/deleteMyRecipe/${id}`, {
    method: "DELETE",
  });
}

export async function adminDeleteRecipe(id) {
  await request(`/recipes/${id}`, {
    method: "DELETE",
  });
}

// ── Admin Category Management APIs ──

export async function createCategory(name, emoji, img) {
  const body = { name };
  if (emoji && emoji.trim()) body.emoji = emoji.trim();
  if (img && img.trim()) body.img = img.trim();

  const res = await request("/categories", {
    method: "POST",
    body: JSON.stringify(body),
  });
  return res.data.data;
}

export async function deleteCategory(id) {
  await request(`/categories/${id}`, {
    method: "DELETE",
  });
}

// ── Admin User Management APIs ──


export async function getAllUsers() {
  const res = await request("/users");
  return res.data.data;
}

export async function updateUserRole(id, role) {
  const res = await request(`/users/${id}`, {
    method: "PATCH",
    body: JSON.stringify({ role }),
  });
  return res.data.data;
}

export async function adminDeleteUser(id) {
  await request(`/users/${id}`, {
    method: "DELETE",
  });
}

