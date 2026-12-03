import { apiRequest, fetchAllPages } from "./client";

async function fetchCollection(url, params = {}) {
  const size = 200;
  let number = 0;
  const allItems = [];

  while (true) {
    const data = await apiRequest({
      method: "GET",
      url,
      params: {
        ...params,
        size,
        number,
      },
    });

    if (Array.isArray(data)) {
      return data;
    }

    const chunk = Array.isArray(data?.response) ? data.response : [];
    const totalRecords = Number(data?.total_records ?? chunk.length);
    allItems.push(...chunk);

    if (chunk.length === 0 || allItems.length >= totalRecords) {
      break;
    }
    number += 1;
  }

  return allItems;
}

export async function fetchProductGroupsInfo() {
  const data = await apiRequest({
    method: "GET",
    url: "/info",
  });
  const list = Array.isArray(data?.supported_product_groups)
    ? data.supported_product_groups
    : [];
  const hasNaN = list.some(
    (item) => item?.id === "NaN" || item?.name === "NaN",
  );
  if (!hasNaN) {
    return [
      { id: "NaN", name: "NaN", description: "Не маркируется" },
      ...list,
    ];
  }
  return list;
}

export async function fetchProductsList({
  q = "",
  archived = null,
  productGroups = [],
} = {}) {
  const params = {};
  const trimmedQ = q.trim();
  if (trimmedQ) {
    params.q = trimmedQ;
  }
  if (archived === true || archived === false) {
    params.archived = archived;
  }
  if (Array.isArray(productGroups) && productGroups.length > 0) {
    params.product_groups = productGroups;
  }
  return fetchAllPages("/api/v2/products/list", params);
}

export async function fetchProductByGtin(gtin) {
  return apiRequest({
    method: "GET",
    url: `/api/v2/products/${encodeURIComponent(gtin)}`,
  });
}

export async function createProduct(payload, idempotencyKey) {
  return apiRequest({
    method: "POST",
    url: "/api/v2/products/",
    data: payload,
    headers: idempotencyKey ? { "Idempotency-Key": idempotencyKey } : undefined,
  });
}

export async function updateProduct(gtin, payload, idempotencyKey) {
  return apiRequest({
    method: "PATCH",
    url: `/api/v2/products/${encodeURIComponent(gtin)}`,
    data: payload,
    headers: idempotencyKey ? { "Idempotency-Key": idempotencyKey } : undefined,
  });
}

export async function patchProductArchived(gtin, archived) {
  return apiRequest({
    method: "PATCH",
    url: `/api/v2/products/${encodeURIComponent(gtin)}`,
    data: { archived: Boolean(archived) },
  });
}

// Фасовки (product_aggregates)
export async function fetchProductAggregates(gtin) {
  return fetchCollection("/api/v2/product_aggregates/", {
    filter_gtin: gtin,
  });
}

export async function createProductAggregate(payload, idempotencyKey) {
  return apiRequest({
    method: "POST",
    url: "/api/v2/product_aggregates/",
    data: payload,
    headers: idempotencyKey ? { "Idempotency-Key": idempotencyKey } : undefined,
  });
}

export async function updateProductAggregate(id, payload, idempotencyKey) {
  return apiRequest({
    method: "PATCH",
    url: `/api/v2/product_aggregates/${encodeURIComponent(id)}`,
    data: payload,
    headers: idempotencyKey ? { "Idempotency-Key": idempotencyKey } : undefined,
  });
}

export async function deleteProductAggregates(ids, idempotencyKey) {
  return apiRequest({
    method: "DELETE",
    url: "/api/v2/product_aggregates/",
    data: { id_product_aggregates: ids },
    headers: idempotencyKey ? { "Idempotency-Key": idempotencyKey } : undefined,
  });
}

// Сертификаты (prod_certs)
export async function fetchProductCerts(gtin) {
  return fetchCollection(`/api/v2/prod_certs/${encodeURIComponent(gtin)}`);
}

export async function createProductCert(payload, idempotencyKey) {
  return apiRequest({
    method: "POST",
    url: "/api/v2/prod_certs/",
    data: payload,
    headers: idempotencyKey ? { "Idempotency-Key": idempotencyKey } : undefined,
  });
}

export async function updateProductCert(certId, payload, idempotencyKey) {
  return apiRequest({
    method: "PATCH",
    url: `/api/v2/prod_certs/${encodeURIComponent(certId)}`,
    data: payload,
    headers: idempotencyKey ? { "Idempotency-Key": idempotencyKey } : undefined,
  });
}

export async function deleteProductCerts(certIds, idempotencyKey) {
  return apiRequest({
    method: "DELETE",
    url: "/api/v2/prod_certs/",
    data: { id_certificates: certIds },
    headers: idempotencyKey ? { "Idempotency-Key": idempotencyKey } : undefined,
  });
}

// Лицензии на производство (prod_lic)
export async function fetchProductLicenses(gtin) {
  return fetchCollection(`/api/v2/prod_lic/${encodeURIComponent(gtin)}`);
}

export async function createProductLicense(payload, idempotencyKey) {
  return apiRequest({
    method: "POST",
    url: "/api/v2/prod_lic/",
    data: payload,
    headers: idempotencyKey ? { "Idempotency-Key": idempotencyKey } : undefined,
  });
}

export async function updateProductLicense(licId, payload, idempotencyKey) {
  return apiRequest({
    method: "PATCH",
    url: `/api/v2/prod_lic/${encodeURIComponent(licId)}`,
    data: payload,
    headers: idempotencyKey ? { "Idempotency-Key": idempotencyKey } : undefined,
  });
}

export async function deleteProductLicenses(licIds, idempotencyKey) {
  return apiRequest({
    method: "DELETE",
    url: "/api/v2/prod_lic/",
    data: { id_licenses: licIds },
    headers: idempotencyKey ? { "Idempotency-Key": idempotencyKey } : undefined,
  });
}

// Артикулы (product_articles)
export async function fetchProductArticles(gtin) {
  return fetchCollection(
    `/api/v2/products/${encodeURIComponent(gtin)}/articles`,
  );
}

export async function createProductArticle(gtin, payload, idempotencyKey) {
  return apiRequest({
    method: "POST",
    url: `/api/v2/products/${encodeURIComponent(gtin)}/articles`,
    data: payload,
    headers: idempotencyKey ? { "Idempotency-Key": idempotencyKey } : undefined,
  });
}

export async function updateProductArticle(id, payload, idempotencyKey) {
  return apiRequest({
    method: "PATCH",
    url: `/api/v2/product_articles/${encodeURIComponent(id)}`,
    data: payload,
    headers: idempotencyKey ? { "Idempotency-Key": idempotencyKey } : undefined,
  });
}

export async function deleteProductArticle(id, idempotencyKey) {
  return apiRequest({
    method: "DELETE",
    url: `/api/v2/product_articles/${encodeURIComponent(id)}`,
    headers: idempotencyKey ? { "Idempotency-Key": idempotencyKey } : undefined,
  });
}

// Состав набора (set_contents)
export async function fetchSetContents(gtin) {
  return fetchCollection(
    `/api/v2/set_contents/${encodeURIComponent(gtin)}`,
  );
}

// Справочники для карточки товара
export async function fetchCrptOrganizations() {
  return fetchCollection("/api/v2/crpt_organizations/");
}

export async function fetchPrintTemplatesLookup() {
  return fetchCollection("/api/v2/print_templates/lookup");
}

export async function fetchCodeGeneratorsLookup() {
  return fetchCollection("/api/v2/code_generator_templates/lookup");
}

export async function fetchFactoryNumbers() {
  return fetchCollection("/api/v2/factory_numbers/");
}
