export function customerSerializer(customer: {
  id: number;
  username: string;
  email: string;
  status: string;
  createdAt: Date;
}) {
  return {
    id: String(customer.id),
    name: customer.username,
    email: customer.email,
    orders: 0,
    totalSpend: 0,
    status: customer.status,
    joinDate: customer.createdAt.toISOString().split("T")[0],
  };
}
