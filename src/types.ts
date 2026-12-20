export type Article = {
  slug: string;
  title: string;
  description: string;
  author: {
    username: string;
    image: string | null;
  };
  favoritesCount: number;
  favorited: boolean;
  createdAt: string;
  body: string;
  tagList: string[];
};

export type LoginFormData = {
  email: string;
  password: string;
};

export type RegisterFormData = {
  email: string;
  username: string;
  password: string;
  confirmPassword: string;
  agreement: boolean;
};

export type NewArticleType = {
  title: string;
  description: string;
  body: string;
  tagList: string[];
};
export type User = {
  email: string;
  username: string;
  image: string | null;
  bio: string | null;
  token: string;
};
export type SettingsFormData = {
  username: string;
  email: string;
  password: string;
  image: string;
};
