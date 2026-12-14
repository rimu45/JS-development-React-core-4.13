import type { LoginFormData, RegisterFormData } from "./types";

const API_BASE_URL = "https://realworld.habsida.net/api";

async function request(url: string, options: RequestInit = {}) {
  const response = await fetch(url, options);

  if (response.status === 429) {
    throw new Error("Too many requests. Please try again later.");
  }

  if (!response.ok) {
  const errorData = await response.json();

  throw new Error(
    errorData.errors
      ? Object.values(errorData.errors).flat().join(", ")
      : "Request failed",
  );
}

  return response.json();
}

export async function getArticles(
  limit: number,
  offset: number,
  options: RequestInit = {},
) {
  const url = `${API_BASE_URL}/articles?limit=${limit}&offset=${offset}`;

  return request(url, options);
}

export async function getArticle(slug: string, options: RequestInit = {}) {
  const url = `${API_BASE_URL}/articles/${slug}`;

  return request(url, options);
}
export async function getTags() {
  const url = `${API_BASE_URL}/tags`;

  return request(url);
}
export async function registerUser(data: RegisterFormData) {
  const url = `${API_BASE_URL}/users`;

  const options: RequestInit = {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      user: {
        username: data.username,
        email: data.email,
        password: data.password,
      },
    }),
  };
  return request(url, options);
}
export async function loginUser(data: LoginFormData) {
  const url = `${API_BASE_URL}/users/login`;

  const options: RequestInit = {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ user: data }),
  };
  return request(url, options);
}
