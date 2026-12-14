export type Article = {
  slug: string;
  title: string;
  description: string;
  author: {
    username: string;
  };
  favoritesCount: number;
  favorited: boolean;
  createdAt: string;
  body: string;
}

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
}