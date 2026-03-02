export const suppliers = [
  {
    id: 1,
    name: 'Sun Pharma Distributors',
    contact: '9876543210',
    email: 'sales@sunpharma.com',
  },
  {
    id: 2,
    name: 'Cipla Agencies',
    contact: '9123456780',
    email: 'orders@cipla.com',
  },
  {
    id: 3,
    name: 'Apollo Pharmacy Hub',
    contact: '8899776655',
    email: 'b2b@apollo.com',
  },
];

export const users = [
  {id: '1', name: 'Dr. Admin'},
  {id: '2', name: 'Pharmacist John'},
  {id: '3', name: 'Staff Mary'},
];

export const medicines = [
  {id: 1, name: 'Dolo 650', type: 'Tablet', company: 'Micro Labs'},
  {id: 2, name: 'Azithral 500', type: 'Tablet', company: 'Alembic'},
  {id: 3, name: 'Ascoril LS', type: 'Syrup', company: 'Glenmark'},
  {id: 4, name: 'Pan 40', type: 'Tablet', company: 'Alkem'},
  {id: 5, name: 'Crostin', type: 'Tablet', company: 'GSK'},
];

export const stock = {
  1: 150, // Dolo
  2: 50, // Azithral
  3: 20, // Ascoril
  4: 100, // Pan 40
  5: 0, // Crostin
};

export const purchaseBills = [
  {
    id: 101,
    bill_no: 'PB-2023-001',
    invoice_no: 'INV-998877',
    supplier_id: 1,
    supplier_name: 'Sun Pharma Distributors',
    bill_date: '10/12/2025',
    status: 1, // Posted
    total: 15000,
    want_to_pay: 1,
    payment_mode: 'Bank Transfer',
    items: [
      {
        id: 1,
        medicine_name: 'Dolo 650',
        qty: 100,
        rate: 10,
        amount: 1000,
        batch_no: 'B123',
        expiry_date: '12/2026',
      },
    ],
  },
  {
    id: 102,
    bill_no: 'PB-2023-002',
    invoice_no: 'INV-554433',
    supplier_id: 2,
    supplier_name: 'Cipla Agencies',
    bill_date: '12/12/2025',
    status: 0, // Draft
    total: 5400,
    want_to_pay: 0,
    items: [],
  },
  {
    id: 103,
    bill_no: 'PB-2023-003',
    invoice_no: 'INV-112233',
    supplier_id: 3,
    supplier_name: 'Apollo Pharmacy Hub',
    bill_date: '14/12/2025',
    status: 3, // Cancelled
    total: 2000,
    want_to_pay: 0,
    items: [],
  },
];

export const filterBills = (
  bills,
  {category, startDate, endDate, supplier},
) => {
  return bills.filter(bill => {
    // Filter by tab/status
    if (category === 'Draft' && bill.status !== 0) return false;
    if (category === 'Posted' && bill.status !== 1) return false;
    if (category === 'Cancelled' && bill.status !== 3) return false;

    // Filter by Supplier
    if (supplier && bill.supplier_name !== supplier) return false;

    return true;
  });
};
