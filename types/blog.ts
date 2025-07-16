export interface Author {
  name: string;
  bio?: string;
  photo?: {
    url: string;
  };
}

export interface Category {
  id: string;
  name: string;
  slug: string;
}

export interface Content {
  html: string;
}

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt?: string;
  createdAt: string;
  content?: Content;
  featuredImage?: {
    url: string;
  };
  author: Author;
  category?: Category[];
}
