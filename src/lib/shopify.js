import { GraphQLClient } from "graphql-request";

const domain = import.meta.env.VITE_SHOPIFY_DOMAIN;
const storefrontAccessToken = import.meta.env
  .VITE_SHOPIFY_STOREFRONT_ACCESS_TOKEN;

const endpoint = `https://${domain}/api/2024-04/graphql.json`;

export const graphQLClient = new GraphQLClient(endpoint, {
  headers: {
    "X-Shopify-Storefront-Access-Token": storefrontAccessToken,
    "Content-Type": "application/json",
  },
});


export async function searchProducts(query) {
  let products = [];
  let hasNextPage = true;
  let cursor = null;

  try {
    while (hasNextPage) {
      const gqlQuery = `
        query searchProducts($query: String!, $cursor: String) {
          products(query: $query, first: 250, after: $cursor) {
            edges {
              node {
                id
                title
                handle
                description
                priceRange {
                  minVariantPrice {
                    amount
                    currencyCode
                  }
                }
                compareAtPriceRange {
                  minVariantPrice {
                    amount
                    currencyCode
                  }
                }
                productType
                options {
                  id
                  name
                  values
                }
                images(first: 1) {
                  edges {
                    node {
                      url
                      altText
                    }
                  }
                }
              }
            }
            pageInfo {
              hasNextPage
              endCursor
            }
          }
        }
      `;

      const variables = {
        query,
        cursor,
      };

      const response = await graphQLClient.request(gqlQuery, variables);
      const newProducts = response?.products?.edges?.map((edge) => edge.node) || [];
      products = [...products, ...newProducts];

      hasNextPage = response?.products?.pageInfo?.hasNextPage || false;
      cursor = response?.products?.pageInfo?.endCursor || null;
    }

    return products;
  } catch (err) {
    console.error("Error searching products:", err);
    return [];
  }
}

// Get featured products for homepage
export async function getFeaturedProducts() {
  const query = `
    {
      products(first: 12) {
        edges {
          node {
            id
            title
            handle
            description
            priceRange {
              minVariantPrice {
                amount
                currencyCode
              }
            }
            compareAtPriceRange {
              minVariantPrice {
                amount
                currencyCode
              }
            }
            images(first: 1) {
              edges {
                node {
                  url
                  altText
                }
              }
            }
          }
        }
      }
    }
  `;

  const response = await graphQLClient.request(query);
  return response.products.edges.map((edge) => edge.node);
}

// Get collections
export async function getCollections() {
  let collections = [];
  let hasNextPage = true;
  let cursor = null;

  while (hasNextPage) {
    const query = `
      query getCollections($cursor: String) {
        collections(first: 50, after: $cursor) {
          edges {
            node {
              id
              title
              handle
              image {
                url
                altText
              }
              products(first: 1) {
                nodes {
                  id
                  featuredImage {
                    url
                    altText
                  }
                  handle
                }
              }
            }
          }
          pageInfo {
            hasNextPage
            endCursor
          }
        }
      }
    `;

    const variables = { cursor };

    const response = await graphQLClient.request(query, variables);

    const newCollections = response.collections.edges.map((edge) => edge.node);
    collections = [...collections, ...newCollections];

    hasNextPage = response.collections.pageInfo.hasNextPage;
    cursor = response.collections.pageInfo.endCursor;
  }

  return collections;
}

// Get products by collection
export async function getProductsByCollection(collectionHandle) {
  let products = [];
  let hasNextPage = true;
  let cursor = null;
  let response;
  let collectionTitle = collectionHandle.charAt(0).toUpperCase() + collectionHandle.slice(1).replace(/-/g, ' ');

  try {
    while (hasNextPage) {
      const query = `
        query getProductsByCollection($handle: String!, $cursor: String) {
          collection(handle: $handle) {
            title
            products(first: 250, after: $cursor) {
              edges {
                node {
                  id
                  title
                  handle
                  description
                  priceRange {
                    minVariantPrice {
                      amount
                      currencyCode
                    }
                  }
                  compareAtPriceRange {
                    minVariantPrice {
                      amount
                      currencyCode
                    }
                  }
                  productType
                  options {
                    id
                    name
                    values
                  }
                  images(first: 1) {
                    edges {
                      node {
                        url
                        altText
                      }
                    }
                  }
                }
              }
              pageInfo {
                hasNextPage
                endCursor
              }
            }
          }
        }
      `;

      const variables = {
        handle: collectionHandle,
        cursor: cursor,
      };

      response = await graphQLClient.request(query, variables);

      if (!response || !response.collection) {
        // Fallback: If handle is not a direct collection, search products by handle term
        const searchedProducts = await searchProducts(collectionHandle);
        return {
          title: collectionTitle,
          products: searchedProducts || []
        };
      }

      collectionTitle = response.collection.title;
      const newProducts = response.collection.products?.edges?.map(
        (edge) => edge.node
      ) || [];
      products = [...products, ...newProducts];

      hasNextPage = response.collection.products?.pageInfo?.hasNextPage || false;
      cursor = response.collection.products?.pageInfo?.endCursor || null;
    }

    return {
      title: collectionTitle,
      products,
    };
  } catch (err) {
    console.warn(`Error getting collection for handle "${collectionHandle}":`, err);
    // Graceful fallback to searchProducts
    try {
      const searchedProducts = await searchProducts(collectionHandle);
      return {
        title: collectionTitle,
        products: searchedProducts || []
      };
    } catch (fallbackErr) {
      return {
        title: collectionTitle,
        products: []
      };
    }
  }
}

// Get product details
export async function getProductByHandle(handle) {
  const query = `
    query getProductByHandle($handle: String!) {
      product(handle: $handle) {
        id
        title
        handle
        description
        descriptionHtml
        productType
        options {
          id
          name
          values
        }
        variants(first: 100) {
          edges {
            node {
              id
              title
              price {
                amount
                currencyCode
              }
              compareAtPrice {
                amount
                currencyCode
              }
              availableForSale
              selectedOptions {
                name
                value
              }
            }
          }
        }
        images(first: 10) {
          edges {
            node {
              url
              altText
            }
          }
        }
        metafields(identifiers: [{key: "gender", namespace: "custom"},{key: "age_group", namespace: "custom"},{key: "brand", namespace: "custom"},{key: "product_care", namespace: "custom"},{key: "product_details", namespace: "custom"}]) {
          value
          key
        }
      }
    }
  `;

  const variables = {
    handle,
  };

  const response = await graphQLClient.request(query, variables);
  return response.product;
}

// Helper to resolve Product GID to Variant GID if needed
export async function getVariantIdFromProductId(productId) {
  if (!productId || typeof productId !== 'string') return productId;
  if (!productId.includes('/Product/')) return productId; // Already a variant or other GID

  try {
    const query = `
      query getProductVariant($id: ID!) {
        node(id: $id) {
          ... on Product {
            variants(first: 1) {
              edges {
                node {
                  id
                }
              }
            }
          }
        }
      }
    `;
    const data = await graphQLClient.request(query, { id: productId });
    const resolvedId = data?.node?.variants?.edges?.[0]?.node?.id;
    return resolvedId || productId;
  } catch (err) {
    console.warn("Failed to resolve variant ID from product ID:", err);
    return productId;
  }
}

// Create cart with automatic Product ID resolution and resilient fallback
export async function createCart(cartInput) {
  const query = `
    mutation cartCreate($input: CartInput!) {
      cartCreate(input: $input) {
        cart {
          id
          checkoutUrl
          discountCodes {
            code
            applicable
          }
          cost {
            subtotalAmount {
              amount
              currencyCode
            }
            totalAmount {
              amount
              currencyCode
            }
          }
        }
        userErrors {
          code
          field
          message
        }
      }
    }
  `;

  // Support both array of lineItems or full cartInput object
  let rawInput = Array.isArray(cartInput) ? { lines: cartInput } : { ...cartInput };

  // Sanitize line items to ensure all merchandiseIds are valid ProductVariant IDs
  if (rawInput.lines && Array.isArray(rawInput.lines)) {
    const resolvedLines = await Promise.all(
      rawInput.lines.map(async (line) => {
        let mId = line.merchandiseId || line.id;
        if (mId && typeof mId === 'string' && mId.includes('/Product/')) {
          const resolved = await getVariantIdFromProductId(mId);
          if (resolved) mId = resolved;
        }
        return {
          merchandiseId: mId,
          quantity: line.quantity || 1,
        };
      })
    );
    rawInput.lines = resolvedLines;
  }

  try {
    const response = await graphQLClient.request(query, { input: rawInput });
    const cart = response?.cartCreate?.cart;
    const userErrors = response?.cartCreate?.userErrors;

    if (cart && cart.checkoutUrl) {
      return cart;
    }

    // If there were user errors (e.g. invalid discount code), retry without discount codes
    if (userErrors && userErrors.length > 0 && rawInput.discountCodes) {
      console.warn("Retrying cart creation without discount codes due to error:", userErrors);
      const fallbackInput = { lines: rawInput.lines };
      const fallbackRes = await graphQLClient.request(query, { input: fallbackInput });
      return fallbackRes?.cartCreate?.cart;
    }

    return cart;
  } catch (err) {
    console.error("Shopify cartCreate request error:", err);
    // If request failed with discount code, attempt retry with lines only
    if (rawInput.discountCodes) {
      try {
        const fallbackInput = { lines: rawInput.lines };
        const fallbackRes = await graphQLClient.request(query, { input: fallbackInput });
        return fallbackRes?.cartCreate?.cart;
      } catch (fallbackErr) {
        console.error("Fallback cartCreate failed:", fallbackErr);
      }
    }
    throw err;
  }
}

// Validate discount code against Shopify Store
export async function validateDiscountWithShopify(lineItems, discountCode) {
  try {
    const input = {
      lines: lineItems,
      discountCodes: [discountCode]
    };
    const cartRes = await createCart(input);
    if (!cartRes || !cartRes.discountCodes) return null;

    const codeInfo = cartRes.discountCodes.find(
      (d) => d.code.toUpperCase() === discountCode.toUpperCase()
    );

    const isApplicable = Boolean(codeInfo && codeInfo.applicable);
    const subtotal = parseFloat(cartRes.cost?.subtotalAmount?.amount || 0);
    const total = parseFloat(cartRes.cost?.totalAmount?.amount || 0);
    const discountVal = (isApplicable && subtotal > total) ? (subtotal - total) : 0;

    return {
      code: discountCode.toUpperCase(),
      applicable: isApplicable,
      discountAmount: discountVal,
      checkoutUrl: cartRes.checkoutUrl
    };
  } catch (err) {
    console.warn("Store discount verification error:", err);
    return null;
  }
}

// Fallback rich blog articles data
export const FALLBACK_ARTICLES = [
  {
    id: "blog-1",
    handle: "how-to-choose-the-perfect-thermal-wear-for-extreme-winters",
    title: "How to Choose the Perfect Thermal Wear for Extreme Winters",
    excerpt: "Staying warm during chilly winters doesn me hard. Discover the technology behind Rupa Torrido thermals and how micro-stretch cotton keeps you snug without bulk.",
    contentHtml: `
      <p class="lead">Winter demands smart layering, and the foundation of any great winter outfit begins with the right thermal wear.</p>
      <h2>Understanding Thermal Insulation</h2>
      <p>Thermal clothing works by trapping heat generated by your body in microscopic air pockets between the fabric fibers. Rupa Torrido thermals utilize 100% super-combed cotton blended with micro-stretch fibers to provide maximum warmth while maintaining breathability.</p>
      <h2>Key Factors to Consider</h2>
      <ul>
        <li><strong>Fabric Weight:</strong> Choose light-to-medium weight for daily urban wear and heavy-duty double layer thermals for sub-zero climates.</li>
        <li><strong>Fit:</strong> Thermals should fit snug against the skin without restricting movement or blood circulation.</li>
        <li><strong>Moisture Wicking:</strong> Look for breathable weaves that prevent sweat accumulation during indoor activities.</li>
      </ul>
      <p>Upgrade your winter wardrobe today with Rupa's flagship Torrido collection for men, women, and kids.</p>
    `,
    publishedAt: "2026-01-15T10:00:00Z",
    readTime: "4 min read",
    category: "Guide",
    authorV2: { name: "Rupa Fashion Editorial" },
    image: {
      url: "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=1000&auto=format&fit=crop",
      altText: "Thermal Wear Guide"
    }
  },
  {
    id: "blog-2",
    handle: "the-ultimate-innerwear-care-guide-for-longer-fabric-life",
    title: "The Ultimate Innerwear Care Guide: How to Extend Fabric Life",
    excerpt: "Extend the softness, elasticity, and shape of your favorite cotton briefs, trunks, and thermals with these simple laundry and washing techniques.",
    contentHtml: `
      <p>Premium cotton innerwear deserves gentle care to preserve its elasticity and color vibrancy over time.</p>
      <h2>Top Care Tips:</h2>
      <ol>
        <li><strong>Wash in Cold Water:</strong> Hot water breaks down elastic spandex fibers faster. Always opt for cold or warm gentle cycles.</li>
        <li><strong>Use Mild Detergents:</strong> Avoid harsh bleaching agents that weaken natural cotton threads.</li>
        <li><strong>Air Dry in Shade:</strong> Direct harsh sunlight can fade dark colors and stiffen cotton texture. Air drying preserves micro-softness.</li>
      </ol>
    `,
    publishedAt: "2026-02-01T14:30:00Z",
    readTime: "3 min read",
    category: "Care Guide",
    authorV2: { name: "Textile Care Specialist" },
    image: {
      url: "https://images.unsplash.com/photo-1517677208171-0bc6725a3e60?w=1000&auto=format&fit=crop",
      altText: "Innerwear Care"
    }
  },
  {
    id: "blog-3",
    handle: "breathable-fabrics-101-why-100-combed-cotton-matters",
    title: "Breathable Fabrics 101: Why 100% Combed Cotton Matters",
    excerpt: "Not all cotton is created equal. Learn why combed cotton offers superior softness, anti-chafing comfort, and long-lasting durability.",
    contentHtml: `
      <p>Combing cotton is an additional refinement process where short fibers and impurities are combed out, leaving only long, straight, ultra-soft cotton strands.</p>
      <h2>Benefits of Combed Cotton:</h2>
      <p>1. Anti-chafing seamless feel against sensitive skin.</p>
      <p>2. High moisture absorption keeping you sweat-free through summer humidity.</p>
      <p>3. Minimal pilling after repeated machine washes.</p>
    `,
    publishedAt: "2026-02-10T09:15:00Z",
    readTime: "5 min read",
    category: "Fabric Innovation",
    authorV2: { name: "Rupa Design Studio" },
    image: {
      url: "https://images.unsplash.com/photo-1520006403909-838d6b92c22e?w=1000&auto=format&fit=crop",
      altText: "Combed Cotton Fabric"
    }
  }
];

export async function getArticles() {
  try {
    const query = `
      {
        articles(first: 10) {
          edges {
            node {
              id
              title
              handle
              excerpt
              contentHtml
              publishedAt
              authorV2 {
                name
              }
              image {
                url
                altText
              }
            }
          }
        }
      }
    `;

    const response = await graphQLClient.request(query);
    const articles = response?.articles?.edges?.map((edge) => edge.node) || [];
    if (articles.length > 0) return articles;
    return FALLBACK_ARTICLES;
  } catch (err) {
    console.warn("Using fallback articles due to API response or missing blog scope:", err);
    return FALLBACK_ARTICLES;
  }
}

export async function getArticleByHandle(handle) {
  try {
    const articles = await getArticles();
    const article = articles.find(a => a.handle === handle);
    if (article) return article;
    return FALLBACK_ARTICLES.find(a => a.handle === handle) || FALLBACK_ARTICLES[0];
  } catch (err) {
    return FALLBACK_ARTICLES.find(a => a.handle === handle) || FALLBACK_ARTICLES[0];
  }
}

export async function getSaleProducts() {
  try {
    let saleProducts = [];
    let hasNextPage = true;
    let cursor = null;

    while (hasNextPage) {
      const query = `
        query getSaleProductsQuery($cursor: String) {
          products(first: 250, after: $cursor) {
            edges {
              node {
                id
                title
                handle
                description
                priceRange {
                  minVariantPrice {
                    amount
                    currencyCode
                  }
                }
                compareAtPriceRange {
                  minVariantPrice {
                    amount
                    currencyCode
                  }
                }
                variants(first: 10) {
                  edges {
                    node {
                      price {
                        amount
                      }
                      compareAtPrice {
                        amount
                      }
                    }
                  }
                }
                images(first: 1) {
                  edges {
                    node {
                      url
                      altText
                    }
                  }
                }
              }
            }
            pageInfo {
              hasNextPage
              endCursor
            }
          }
        }
      `;

      const response = await graphQLClient.request(query, { cursor });
      const nodes = response?.products?.edges?.map((edge) => edge.node) || [];

      // Strictly filter products that have authentic discounts in Shopify (compareAtPrice > price)
      const discountedNodes = nodes.filter((product) => {
        const price = parseFloat(product.priceRange?.minVariantPrice?.amount || 0);
        const compareAt = parseFloat(product.compareAtPriceRange?.minVariantPrice?.amount || 0);
        if (compareAt > price) return true;

        return product.variants?.edges?.some((vEdge) => {
          const vPrice = parseFloat(vEdge.node.price?.amount || 0);
          const vCompareAt = parseFloat(vEdge.node.compareAtPrice?.amount || 0);
          return vCompareAt > vPrice;
        });
      });

      saleProducts = [...saleProducts, ...discountedNodes];
      hasNextPage = response?.products?.pageInfo?.hasNextPage || false;
      cursor = response?.products?.pageInfo?.endCursor || null;
    }

    return saleProducts;
  } catch (err) {
    console.error("Error fetching sale products:", err);
    return [];
  }
}

