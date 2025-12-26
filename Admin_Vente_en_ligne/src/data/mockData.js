// Données mock pour le Dashboard
export const mockStats = {
  revenue: {
    total: 12500000,
    change: 12.5,
    period: 'ce mois'
  },
  orders: {
    total: 342,
    change: 8.3,
    period: 'ce mois'
  },
  products: {
    total: 156,
    change: 5,
    period: 'nouveaux'
  },
  customers: {
    total: 1248,
    change: 15.2,
    period: 'ce mois'
  }
}

export const mockRecentOrders = [
  {
    id: 1,
    orderNumber: 'CMD-2024-001',
    customer: 'Jean Dupont',
    product: 'Produit Digital Premium',
    amount: 50000,
    status: 'completed',
    date: '2024-01-15'
  },
  {
    id: 2,
    orderNumber: 'CMD-2024-002',
    customer: 'Marie Martin',
    product: 'Template Premium',
    amount: 80000,
    status: 'pending',
    date: '2024-01-14'
  },
  {
    id: 3,
    orderNumber: 'CMD-2024-003',
    customer: 'Pierre Durand',
    product: 'Formation Complète',
    amount: 120000,
    status: 'processing',
    date: '2024-01-13'
  },
  {
    id: 4,
    orderNumber: 'CMD-2024-004',
    customer: 'Sophie Bernard',
    product: 'Service Premium',
    amount: 95000,
    status: 'completed',
    date: '2024-01-12'
  },
  {
    id: 5,
    orderNumber: 'CMD-2024-005',
    customer: 'Luc Petit',
    product: 'Produit Digital Premium',
    amount: 50000,
    status: 'cancelled',
    date: '2024-01-11'
  }
]

export const mockPopularProducts = [
  {
    id: 1,
    title: 'Produit Digital Premium',
    image: 'https://images.unsplash.com/photo-1551650975-87deedd944c3?w=400&h=300&fit=crop',
    sales: 245,
    revenue: 12250000
  },
  {
    id: 2,
    title: 'Template Premium',
    image: 'https://images.unsplash.com/photo-1561070791-2526d30994b5?w=400&h=300&fit=crop',
    sales: 189,
    revenue: 15120000
  },
  {
    id: 3,
    title: 'Formation Complète',
    image: 'https://images.unsplash.com/photo-1501504905252-473c47e087f8?w=400&h=300&fit=crop',
    sales: 156,
    revenue: 18720000
  },
  {
    id: 4,
    title: 'Service Premium',
    image: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=400&h=300&fit=crop',
    sales: 134,
    revenue: 12730000
  }
]

export const mockSalesData = [
  { month: 'Jan', sales: 45000 },
  { month: 'Fév', sales: 52000 },
  { month: 'Mar', sales: 48000 },
  { month: 'Avr', sales: 61000 },
  { month: 'Mai', sales: 55000 },
  { month: 'Juin', sales: 68000 }
]

// Données mock pour les produits
export const categories = ['Tous', 'Logiciel', 'Design', 'Formation', 'Service', 'Template']

export const mockProducts = [
  {
    id: 1,
    title: 'Produit Digital Premium',
    description: 'Description complète du produit digital avec toutes les fonctionnalités incluses.',
    price: 50000,
    originalPrice: 250000,
    discount: 80,
    image: 'https://images.unsplash.com/photo-1551650975-87deedd944c3?w=400&h=300&fit=crop',
    category: 'Logiciel',
    stock: 150,
    sales: 245,
    status: 'published',
    createdAt: '2024-01-01'
  },
  {
    id: 2,
    title: 'Template Premium',
    description: 'Template moderne et responsive pour tous vos projets web.',
    price: 80000,
    originalPrice: 200000,
    discount: 60,
    image: 'https://images.unsplash.com/photo-1561070791-2526d30994b5?w=400&h=300&fit=crop',
    category: 'Template',
    stock: 89,
    sales: 189,
    status: 'published',
    createdAt: '2024-01-05'
  },
  {
    id: 3,
    title: 'Formation Complète',
    description: 'Formation en ligne complète avec support et certificat.',
    price: 120000,
    originalPrice: 300000,
    discount: 60,
    image: 'https://images.unsplash.com/photo-1501504905252-473c47e087f8?w=400&h=300&fit=crop',
    category: 'Formation',
    stock: 0,
    sales: 156,
    status: 'published',
    createdAt: '2024-01-10'
  },
  {
    id: 4,
    title: 'Service Premium',
    description: 'Service de consultation premium avec accompagnement personnalisé.',
    price: 95000,
    originalPrice: 180000,
    discount: 47,
    image: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=400&h=300&fit=crop',
    category: 'Service',
    stock: 45,
    sales: 134,
    status: 'published',
    createdAt: '2024-01-08'
  },
  {
    id: 5,
    title: 'Design Pack',
    description: 'Pack complet de designs pour vos projets créatifs.',
    price: 65000,
    originalPrice: 150000,
    discount: 57,
    image: 'https://images.unsplash.com/photo-1561070791-2526d30994b5?w=400&h=300&fit=crop',
    category: 'Design',
    stock: 120,
    sales: 98,
    status: 'draft',
    createdAt: '2024-01-12'
  },
  {
    id: 6,
    title: 'Application Mobile',
    description: 'Application mobile complète avec toutes les fonctionnalités.',
    price: 150000,
    originalPrice: 400000,
    discount: 62,
    image: 'https://images.unsplash.com/photo-1551650975-87deedd944c3?w=400&h=300&fit=crop',
    category: 'Logiciel',
    stock: 30,
    sales: 67,
    status: 'draft',
    createdAt: '2024-01-03'
  }
]

// Données mock pour les commandes
export const mockOrders = [
  {
    id: 1,
    orderNumber: 'CMD-2024-001',
    customerId: 1,
    customerName: 'Jean Dupont',
    customerEmail: 'jean.dupont@email.com',
    products: [
      { id: 1, title: 'Produit Digital Premium', quantity: 1, price: 50000 }
    ],
    totalAmount: 50000,
    status: 'completed',
    paymentMethod: 'Carte bancaire',
    date: '2024-01-15',
    createdAt: '2024-01-15T10:30:00',
    shippingAddress: '123 Rue de la Paix, 75001 Paris'
  },
  {
    id: 2,
    orderNumber: 'CMD-2024-002',
    customerId: 2,
    customerName: 'Marie Martin',
    customerEmail: 'marie.martin@email.com',
    products: [
      { id: 2, title: 'Template Premium', quantity: 2, price: 80000 }
    ],
    totalAmount: 160000,
    status: 'pending',
    paymentMethod: 'PayPal',
    date: '2024-01-14',
    createdAt: '2024-01-14T14:20:00',
    shippingAddress: '456 Avenue des Champs, 69000 Lyon'
  },
  {
    id: 3,
    orderNumber: 'CMD-2024-003',
    customerId: 3,
    customerName: 'Pierre Durand',
    customerEmail: 'pierre.durand@email.com',
    products: [
      { id: 3, title: 'Formation Complète', quantity: 1, price: 120000 }
    ],
    totalAmount: 120000,
    status: 'processing',
    paymentMethod: 'Virement',
    date: '2024-01-13',
    createdAt: '2024-01-13T09:15:00',
    shippingAddress: '789 Boulevard Maritime, 13000 Marseille'
  },
  {
    id: 4,
    orderNumber: 'CMD-2024-004',
    customerId: 4,
    customerName: 'Sophie Bernard',
    customerEmail: 'sophie.bernard@email.com',
    products: [
      { id: 4, title: 'Service Premium', quantity: 1, price: 95000 }
    ],
    totalAmount: 95000,
    status: 'completed',
    paymentMethod: 'Carte bancaire',
    date: '2024-01-12',
    createdAt: '2024-01-12T16:45:00',
    shippingAddress: '321 Rue du Commerce, 33000 Bordeaux'
  },
  {
    id: 5,
    orderNumber: 'CMD-2024-005',
    customerId: 1,
    customerName: 'Jean Dupont',
    customerEmail: 'jean.dupont@email.com',
    products: [
      { id: 1, title: 'Produit Digital Premium', quantity: 1, price: 50000 }
    ],
    totalAmount: 50000,
    status: 'cancelled',
    paymentMethod: 'Carte bancaire',
    date: '2024-01-11',
    createdAt: '2024-01-11T11:00:00',
    shippingAddress: '123 Rue de la Paix, 75001 Paris'
  },
  {
    id: 6,
    orderNumber: 'CMD-2024-006',
    customerId: 5,
    customerName: 'Luc Petit',
    customerEmail: 'luc.petit@email.com',
    products: [
      { id: 5, title: 'Design Pack', quantity: 3, price: 65000 }
    ],
    totalAmount: 195000,
    status: 'processing',
    paymentMethod: 'PayPal',
    date: '2024-01-10',
    createdAt: '2024-01-10T13:30:00',
    shippingAddress: '654 Rue de la République, 31000 Toulouse'
  }
]

// Données mock pour les clients
export const mockCustomers = [
  {
    id: 1,
    name: 'Jean Dupont',
    email: 'jean.dupont@email.com',
    phone: '+33 6 12 34 56 78',
    address: '123 Rue de la Paix, 75001 Paris',
    totalOrders: 2,
    totalSpent: 100000,
    lastOrderDate: '2024-01-15',
    status: 'active',
    registrationDate: '2023-12-01',
    orders: [1, 5]
  },
  {
    id: 2,
    name: 'Marie Martin',
    email: 'marie.martin@email.com',
    phone: '+33 6 23 45 67 89',
    address: '456 Avenue des Champs, 69000 Lyon',
    totalOrders: 1,
    totalSpent: 160000,
    lastOrderDate: '2024-01-14',
    status: 'active',
    registrationDate: '2023-11-15',
    orders: [2]
  },
  {
    id: 3,
    name: 'Pierre Durand',
    email: 'pierre.durand@email.com',
    phone: '+33 6 34 56 78 90',
    address: '789 Boulevard Maritime, 13000 Marseille',
    totalOrders: 1,
    totalSpent: 120000,
    lastOrderDate: '2024-01-13',
    status: 'active',
    registrationDate: '2023-10-20',
    orders: [3]
  },
  {
    id: 4,
    name: 'Sophie Bernard',
    email: 'sophie.bernard@email.com',
    phone: '+33 6 45 67 89 01',
    address: '321 Rue du Commerce, 33000 Bordeaux',
    totalOrders: 1,
    totalSpent: 95000,
    lastOrderDate: '2024-01-12',
    status: 'active',
    registrationDate: '2023-09-10',
    orders: [4]
  },
  {
    id: 5,
    name: 'Luc Petit',
    email: 'luc.petit@email.com',
    phone: '+33 6 56 78 90 12',
    address: '654 Rue de la République, 31000 Toulouse',
    totalOrders: 1,
    totalSpent: 195000,
    lastOrderDate: '2024-01-10',
    status: 'active',
    registrationDate: '2023-08-05',
    orders: [6]
  }
]
