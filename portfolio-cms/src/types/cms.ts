export type PublishStatus = "draft" | "published";

export type Section = {
  id: string;
  key: string;
  title: string;
  is_enabled: boolean;
  order_index: number;
};

export type ContentItem = {
  id: string;
  section_id: string;
  slug: string;
  title: string;
  subtitle: string | null;
  description: string | null;
  data_json: Record<string, unknown>;
  status: PublishStatus;
  order_index: number;
  updated_at: string;
};

export type UserRole = "admin" | "editor";

export type Asset = {
  id: string;
  bucket: string;
  path: string;
  mime: string | null;
  size_bytes: number | null;
  alt: string | null;
  is_public: boolean;
  created_at: string;
};
