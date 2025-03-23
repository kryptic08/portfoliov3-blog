export interface BlogPost {
  id: string | number;
  title: string;
  slug: string;
  content: string;
  excerpt?: string;
  featuredImage?: string;
  publishedAt: string;
  author?: string;
  tags?: string[];
}
