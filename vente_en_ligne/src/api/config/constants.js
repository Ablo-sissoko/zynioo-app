export const CLE_PUBLIC = "348uhjsfdbjheeb2039";

export const ENDPOINTS = {
    PRODUCTS: {
        CREATE: "/product/create",
        READ: "/product/read",
        ADD_FILE: "/product/fichiers/create",
        READ_FILES: "/product/fichiers/read"
    },
    CATEGORIES: {
        CREATE: "/category/create",
        READ: "/category/read",
        DELETE: "/category/delete",
        READ_ACTIVE: "/category_of_products/read"
    },
    FAQS: {
        CREATE: "/faqs/create",
        READ: "/faqs/read",
        READ_WITH_PRODUCTS: "/faqs_and_products/read"
    },
    FORMATIONS: {
        CREATE_CHAPTER: "/formations/chapitres/create",
        READ_CHAPTERS: "/formations/chapitres/read",
        CREATE_SUB_CHAPTER: "/formations/chapitres/sous-titres/create",
        READ_SUB_CHAPTERS: "/formations/chapitres/sous-titres/read"
    },
    BOUTIQUES: {
        CREATE: "/boutique/create"
    },
    AVIS: {
        CREATE: "/avis/create",
        READ: "/avis/read",
        COUNT: "/avis/count/read"
    },
    COUPONS: {
        VALIDATION: "/coupon/validation"
    },
    PAYMENT: {
        GET_CONTEXT: "https://api-edge.chariow.com/utils/context",
        GET_METHODS: "/country/read"
    }
};