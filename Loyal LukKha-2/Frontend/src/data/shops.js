import { Cake, Coffee, CupSoda, IceCream, Pizza, Utensils } from "lucide-react";

export const shops = [
  { name: "Coffee House", category: "Coffee & Beverages", filter: "Coffee", description: "Enjoy freshly brewed coffee and your favourite beverages.", icon: Coffee, tag: "Coffee Lovers", tone: "sky" },
  { name: "Sweet Treats", category: "Bakery & Desserts", filter: "Bakery", description: "Discover delicious cakes, pastries and sweet delights.", icon: Cake, tag: "Sweet Moments", tone: "purple" },
  { name: "Food Corner", category: "Restaurant", filter: "Restaurant", description: "Enjoy tasty meals and make every visit rewarding.", icon: Utensils, tag: "Food & Dining", tone: "navy" },
  { name: "Ice Cream Hub", category: "Ice Cream & Desserts", filter: "Bakery", description: "Make your day sweeter with refreshing ice cream treats.", icon: IceCream, tag: "Cool Treats", tone: "deep" },
  { name: "Fresh Juice Bar", category: "Juices & Drinks", filter: "Coffee", description: "Refresh yourself with fresh juices and cool drinks.", icon: CupSoda, tag: "Fresh & Healthy", tone: "lav" },
  { name: "Pizza Station", category: "Fast Food", filter: "Restaurant", description: "Enjoy delicious bites and your favourite pizza flavours.", icon: Pizza, tag: "Quick Bites", tone: "royal" },
];

export const shopFilters = ["All", "Coffee", "Bakery", "Restaurant"];
