import type {
  LoginFormData,
  NewArticleType,
  RegisterFormData,
  SettingsFormData,
} from "./types";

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
  if (response.status === 204) {
    return null;
  }

  return response.json();
}

export async function getArticles(
  limit: number,
  offset: number,
  token?: string | null,
  options: RequestInit = {},
) {
  const url = `${API_BASE_URL}/articles?limit=${limit}&offset=${offset}`;

  const headers = new Headers(options.headers);

  if (token) {
    headers.set("Authorization", `Token ${token}`);
  }

  return request(url, {
    ...options,
    headers,
  });
}

export async function getArticle(
  slug: string,
  token?: string | null,
  options: RequestInit = {},
) {
  const url = `${API_BASE_URL}/articles/${slug}`;

  const headers = new Headers(options.headers);

  if (token) {
    headers.set("Authorization", `Token ${token}`);
  }

  return request(url, {
    ...options,
    headers,
  });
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
export async function getArticlesByFavorited(username: string) {
  const params = new URLSearchParams({
    favorited: username,
    limit: "100",
  });

  const url = `${API_BASE_URL}/articles?${params.toString()}`;

  return request(url);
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

export async function getCurrentUser(token: string) {
  const url = `${API_BASE_URL}/user`;

  const options: RequestInit = {
    headers: {
      Authorization: `Token ${token}`,
    },
  };
  return request(url, options);
}
export async function updateUser(token: string, data: SettingsFormData) {
  const url = `${API_BASE_URL}/user`;

  const userData = {
    username: data.username,
    email: data.email,
    image: data.image || null,
    ...(data.password ? { password: data.password } : {}),
  };

  const options: RequestInit = {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Token ${token}`,
    },
    body: JSON.stringify({
      user: userData,
    }),
  };

  return request(url, options);
}
export async function getArticlesByAuthor(username: string) {
  const params = new URLSearchParams({
    author: username,
    limit: "100",
  });

  const url = `${API_BASE_URL}/articles?${params.toString()}`;

  return request(url);
}

export async function newArticleForm(data: NewArticleType, token: string) {
  const url = `${API_BASE_URL}/articles`;

  const options: RequestInit = {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Token ${token}`,
    },
    body: JSON.stringify({
      article: {
        title: data.title,
        description: data.description,
        body: data.body,
        tagList: data.tagList,
      },
    }),
  };
  return request(url, options);
}

export async function updateArticle(
  token: string,
  slug: string,
  data: NewArticleType,
) {
  const url = `${API_BASE_URL}/articles/${slug}`;

  const options: RequestInit = {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Token ${token}`,
    },
    body: JSON.stringify({
      article: {
        title: data.title,
        description: data.description,
        body: data.body,
        tagList: data.tagList,
      },
    }),
  };
  return request(url, options);
}

export async function deleteArticle(slug: string, token: string) {
  const url = `${API_BASE_URL}/articles/${slug}`;

  const options: RequestInit = {
    method: "DELETE",
    headers: {
      Authorization: `Token ${token}`,
    },
  };
  return request(url, options);
}
export async function favoriteArticle(slug: string, token: string) {
  const url = `${API_BASE_URL}/articles/${slug}/favorite`;

  const options: RequestInit = {
    method: "POST",
    headers: {
      Authorization: `Token ${token}`,
    },
  };

  return request(url, options);
}

export async function unfavoriteArticle(slug: string, token: string) {
  const url = `${API_BASE_URL}/articles/${slug}/favorite`;

  const options: RequestInit = {
    method: "DELETE",
    headers: {
      Authorization: `Token ${token}`,
    },
  };

  return request(url, options);
}
