import {
  ProductCategory,
  CreateProductCategoryDto,
  UpdateProductCategoryDto,
} from '../types/productCategory.types';
import {
  API_BASE_URL,
  authFetch,
  extractApiDataList,
  extractApiDataObject,
} from '@/config/api.config';

const STORAGE_KEY = 'adwika_admin_product_categories_v1';

function normalizeCategory(raw: any): ProductCategory {
  const id = raw.id || raw.uniqueId || raw._id || raw.categoryId || `cat-${Date.now()}`;
  const categoryId = raw.categoryId || raw.id || 'category';
  return {
    id: String(id),
    uniqueId: raw.uniqueId ? String(raw.uniqueId) : String(id),
    categoryId: String(categoryId),
    title: raw.title || '',
    description: raw.description || '',
    imageUrl: raw.imageUrl || raw.image_url || '',
    bannerImageUrl: raw.bannerImageUrl || raw.banner_image_url || '',
    orderBy: Number(raw.orderBy ?? raw.order_by ?? 1),
    isActive:
      typeof raw.isActive === 'boolean'
        ? raw.isActive
        : typeof raw.is_active === 'boolean'
        ? raw.is_active
        : true,
    createdAt: raw.createdAt || new Date().toISOString(),
    updatedAt: raw.updatedAt || new Date().toISOString(),
  };
}

export const productCategoryService = {
  /**
   * 3.1 Get All Categories
   * GET /api/v1/product-categories (also accessible as /categories)
   * Query Params: isActive=true
   */
  async getAll(params?: { isActive?: boolean }): Promise<{ data: ProductCategory[]; fromApi: boolean }> {
    try {
      const qs = params?.isActive !== undefined ? `?isActive=${params.isActive}` : '';
      let response = await authFetch(`${API_BASE_URL}/product-categories${qs}`, {
        method: 'GET',
        headers: { Accept: 'application/json' },
      });

      if (response.status === 404) {
        response = await authFetch(`${API_BASE_URL}/categories${qs}`, {
          method: 'GET',
          headers: { Accept: 'application/json' },
        });
      }

      if (response.ok) {
        const json = await response.json();
        const rawList = extractApiDataList(json);
        const list = rawList.map(normalizeCategory);
        return { data: list, fromApi: true };
      }
    } catch {
      // API request failed
    }

    return { data: [], fromApi: false };
  },

  /**
   * 3.2 Get Single Category
   * GET /api/v1/product-categories/:id (Accepts Mongo _id or slug kurtis, suits, co-ords, etc.)
   */
  async getById(id: string): Promise<{ data: ProductCategory; fromApi: boolean }> {
    try {
      let response = await authFetch(`${API_BASE_URL}/product-categories/${encodeURIComponent(id)}`, {
        method: 'GET',
        headers: { Accept: 'application/json' },
      });

      if (response.status === 404) {
        response = await authFetch(`${API_BASE_URL}/categories/${encodeURIComponent(id)}`, {
          method: 'GET',
          headers: { Accept: 'application/json' },
        });
      }

      if (response.ok) {
        const json = await response.json();
        const raw = extractApiDataObject(json);
        if (raw) {
          return { data: normalizeCategory(raw), fromApi: true };
        }
      }
    } catch {
      // offline fallback
    }

    throw new Error(`Category with ID or slug "${id}" was not found.`);
  },

  /**
   * POST /api/v1/product-categories
   * Payload: { id, title, description, image_url, banner_image_url, order_by, is_active }
   */
  async create(dto: CreateProductCategoryDto): Promise<{ data: ProductCategory; message: string }> {
    const payload = {
      id: dto.id.toLowerCase().trim(),
      title: dto.title.trim(),
      description: (dto.description || '').trim(),
      image_url: (dto.image_url || '').trim(),
      banner_image_url: (dto.banner_image_url || '').trim(),
      order_by: Number(dto.order_by),
      is_active: Boolean(dto.is_active),
    };

    const response = await authFetch(`${API_BASE_URL}/product-categories`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(payload),
    });

    const json = await response.json().catch(() => null);

    if (!response.ok) {
      const errMsg =
        json?.message ||
        (Array.isArray(json?.message) ? json.message.join(', ') : null) ||
        'Failed to create product category. Please verify your inputs.';
      throw new Error(Array.isArray(errMsg) ? errMsg.join(', ') : errMsg);
    }

    const rawData = json?.data || json;
    const createdItem = normalizeCategory(rawData);
    const message = json?.message || 'Product category created successfully';
    return { data: createdItem, message };
  },

  /**
   * PATCH /api/v1/product-categories/:id
   */
  async update(
    id: string,
    dto: UpdateProductCategoryDto
  ): Promise<{ data: ProductCategory; message: string }> {
    const payload: Record<string, any> = {};
    if (dto.id !== undefined) payload.id = dto.id.toLowerCase().trim();
    if (dto.title !== undefined) payload.title = dto.title.trim();
    if (dto.description !== undefined) payload.description = dto.description.trim();
    if (dto.image_url !== undefined) payload.image_url = dto.image_url.trim();
    if (dto.banner_image_url !== undefined) payload.banner_image_url = dto.banner_image_url.trim();
    if (dto.order_by !== undefined) payload.order_by = Number(dto.order_by);
    if (dto.is_active !== undefined) payload.is_active = Boolean(dto.is_active);

    // Also include camelCase versions for backend compatibility
    if (dto.image_url !== undefined) payload.imageUrl = dto.image_url.trim();
    if (dto.banner_image_url !== undefined) payload.bannerImageUrl = dto.banner_image_url.trim();
    if (dto.order_by !== undefined) payload.orderBy = Number(dto.order_by);
    if (dto.is_active !== undefined) payload.isActive = Boolean(dto.is_active);

    let response = await authFetch(`${API_BASE_URL}/product-categories/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (response.status === 404 || response.status === 405) {
      response = await authFetch(`${API_BASE_URL}/product-categories/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify(payload),
      });
    }

    const json = await response.json().catch(() => null);

    if (!response.ok) {
      const errMsg =
        json?.message ||
        (Array.isArray(json?.message) ? json.message.join(', ') : null) ||
        'Failed to update category.';
      throw new Error(Array.isArray(errMsg) ? errMsg.join(', ') : errMsg);
    }

    const rawData = json?.data || json;
    const updatedItem = normalizeCategory(rawData);
    const message = json?.message || 'Product category updated successfully';
    return { data: updatedItem, message };
  },

  /**
   * DELETE /api/v1/product-categories/:id
   */
  async delete(id: string): Promise<{ message: string }> {
    const response = await authFetch(`${API_BASE_URL}/product-categories/${id}`, {
      method: 'DELETE',
      headers: {
        Accept: 'application/json',
      },
    });

    const json = await response.json().catch(() => null);

    if (!response.ok) {
      const errMsg = json?.message || 'Failed to delete category.';
      throw new Error(Array.isArray(errMsg) ? errMsg.join(', ') : errMsg);
    }

    const message = json?.message || 'Product category deleted successfully';
    return { message };
  },

  /**
   * Toggle category active status
   */
  async toggleActive(
    id: string,
    currentStatus: boolean
  ): Promise<{ data: ProductCategory; message: string }> {
    return this.update(id, { is_active: !currentStatus });
  },
};
