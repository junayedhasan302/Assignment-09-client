export const PIZZA_CATEGORIES = [
  "Classic Pizzas",
  "Vegetarian Pizzas",
  "Meat Lovers",
  "Specialty / Gourmet Pizzas",
  "Sides & Appetizers",
  "Beverages & Desserts",
];

export const ORDER_STATUS_META = {
  pending: {
    label: "Pending",
    color:
      "bg-[#D9A441]/20 text-[#8A5A00] border-[#D9A441]/40 dark:bg-[#D9A441]/15 dark:text-[#F0C66B] dark:border-[#D9A441]/30",
  },
  accepted: {
    label: "Accepted",
    color:
      "bg-[#3F7D33]/15 text-[#2F6125] border-[#3F7D33]/35 dark:bg-[#3F7D33]/25 dark:text-[#84D173] dark:border-[#3F7D33]/40",
  },
  rejected: {
    label: "Rejected",
    color:
      "bg-[#C94B16]/15 text-[#A8380B] border-[#C94B16]/35 dark:bg-[#C94B16]/25 dark:text-[#FF8D5C] dark:border-[#C94B16]/40",
  },
  cancelled: {
    label: "Cancelled",
    color:
      "bg-[#6B3A1E]/15 text-[#6B3A1E] border-[#6B3A1E]/30 dark:bg-[#2D1D14] dark:text-[#D4B499] dark:border-[#3E281B]",
  },
};

export const MENU_STATUS_META = {
  pending: {
    label: "Pending Review",
    color:
      "bg-[#D9A441]/20 text-[#8A5A00] border-[#D9A441]/40 dark:bg-[#D9A441]/15 dark:text-[#F0C66B] dark:border-[#D9A441]/30",
  },
  approved: {
    label: "Approved & Active",
    color:
      "bg-[#3F7D33]/15 text-[#2F6125] border-[#3F7D33]/35 dark:bg-[#3F7D33]/25 dark:text-[#84D173] dark:border-[#3F7D33]/40",
  },
  rejected: {
    label: "Rejected",
    color:
      "bg-[#C94B16]/15 text-[#A8380B] border-[#C94B16]/35 dark:bg-[#C94B16]/25 dark:text-[#FF8D5C] dark:border-[#C94B16]/40",
  },
  inactive: {
    label: "Inactive",
    color:
      "bg-[#6B3A1E]/15 text-[#6B3A1E] border-[#6B3A1E]/30 dark:bg-[#2D1D14] dark:text-[#D4B499] dark:border-[#3E281B]",
  },
};
