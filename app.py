from flask import Flask, request, jsonify, send_from_directory
import random
from urllib.parse import quote_plus

app = Flask(__name__)

@app.route('/')
def index():
    return send_from_directory('.', 'index.html')

@app.route('/search')
def search():
    q = request.args.get('q', '')
    if not q:
        return jsonify({"error": "No query provided"}), 400

    platforms = [
        {"name": "Amazon", "link_base": "https://www.amazon.in/s?k="},
        {"name": "Flipkart", "link_base": "https://www.flipkart.com/search?q="},
        {"name": "JioMart", "link_base": "https://www.jiomart.com/search/"},
        {"name": "Myntra", "link_base": "https://www.myntra.com/"}
    ]
    
    # Product image mapping for exact matches - updated with working Unsplash URLs
    product_images = {
        "Xiaomi 17 Ultra": "https://images.unsplash.com/photo-1565849904461-04a58ad377e0?w=400",
        "OPPO Find X9 Pro": "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=400",
        "Samsung Galaxy S26+": "https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=400",
        "Vivo X300 Pro": "https://images.unsplash.com/photo-1580910051074-3eb694886505?w=400",
        "Motorola Edge 70 Fusion": "https://images.unsplash.com/photo-1565849904461-04a58ad377e0?w=400",
        "OnePlus 13": "https://images.unsplash.com/photo-1605236453806-6ff36851218e?w=400",
        "Google Pixel 9": "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=400",
        "iPhone 16": "https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=400",
        "Dell XPS 13": "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=400",
        "MacBook Air M3": "https://images.unsplash.com/photo-1541807084-5c52b6b3adef?w=400",
        "HP Spectre x360": "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=400",
        "Lenovo ThinkPad X1": "https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=400",
        "Asus ROG Zephyrus": "https://images.unsplash.com/photo-1593640408182-31c70c8268f5?w=400",
        "Acer Swift 5": "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=400",
        "Microsoft Surface Laptop": "https://images.unsplash.com/photo-1587614295999-6c1f4c4b98ea?w=400",
        "Razer Blade 15": "https://images.unsplash.com/photo-1593640408182-31c70c8268f5?w=400"
    }

    results = []
    phone_names = ["Xiaomi 17 Ultra", "OPPO Find X9 Pro", "Samsung Galaxy S26+", "Vivo X300 Pro", "Motorola Edge 70 Fusion", "OnePlus 13", "Google Pixel 9", "iPhone 16"]
    laptop_names = ["Dell XPS 13", "MacBook Air M3", "HP Spectre x360", "Lenovo ThinkPad X1", "Asus ROG Zephyrus", "Acer Swift 5", "Microsoft Surface Laptop", "Razer Blade 15"]
    tv_names = ["Samsung 55\" QLED", "LG 65\" OLED C3", "Sony 50\" X90L", "TCL 55\" 6-Series", "Vizio 65\" Quantum", "Hisense 50\" U8H", "Philips 55\" OLED", "Sharp 43\" 4K"]
    shoes_names = ["Nike Air Max", "Adidas Ultraboost", "Puma RS-X", "Reebok Classic", "New Balance 574", "Converse Chuck Taylor", "Vans Old Skool", "Jordan 1 High"]
    beauty_names = ["Maybelline SuperStay", "Lakme Enrich Satin", "L'Oreal Rouge", "MAC Matte Lipstick", "Revlon ColorStay", "Nykaa Liquid Blush", "Blue Heaven Kajal", "SUGAR Eye Shadow Palette"]
    home_names = ["Philips Table Lamp", "Syska LED Lamp", "Wipro Home Light", "Havells Night Lamp", "Panasonic Desk Lamp", "Butterfly LED Lamp", "Signify Desk Light", "Eveready Home Light"]
    appliances_names = ["Samsung 55\" Smart TV", "LG 55\" UHD TV", "Sony Bravia 50\"", "IFB Front Load", "Whirlpool 6kg", "Bosch 8kg", "Godrej Refrigerator", "Haier Air Conditioner"]
    toys_names = ["Teddy Bear Plush", "LEGO Classic Set", "Barbie DreamHouse", "Hot Wheels Pack", "Fisher-Price Activity", "Chicco Toy Car", "VTech Learning Toy", "Play-Doh Set"]
    food_names = ["Organic Honey Jar", "Amul Milk Bottle", "Dabur Chyawanprash", "Nature's Basket Nuts", "Himalaya Health Drink", "MTR Ready-to-Eat", "Britannia Digestive", "Kellogg's Cornflakes"]
    fashion_names = ["H&M Linen Shirt", "Zara Satin Dress", "Levi's Denim Jacket", "Tommy Hilfiger Polo", "Forever 21 Skirt", "Uniqlo Chinos", "Gucci Sneakers", "Adidas Track Pants"]
    grocery_names = ["Tata Salt", "Patanjali Atta", "24 Mantra Rice", "Organic Pulses", "Amul Butter", "Britannia Cheese", "Tropicana Juice", "Lay's Chips"]
    electronics_names = ["iPhone 16", "Samsung Galaxy S26+", "Dell XPS 13", "MacBook Air M3", "Samsung 55\" QLED TV", "LG 65\" OLED TV", "Sony WH-1000XM5 Headphones", "Apple Watch Series 10"]

    category_names = None
    q_lower = q.lower()
    if any(kw in q_lower for kw in ["phone", "mobile", "smartphone"]):
        category_names = phone_names
    elif any(kw in q_lower for kw in ["laptop", "computer", "notebook"]):
        category_names = laptop_names
    elif any(kw in q_lower for kw in ["tv", "television", "led", "oled"]):
        category_names = tv_names
    elif any(kw in q_lower for kw in ["shoe", "sneaker", "boot"]):
        category_names = shoes_names
    elif any(kw in q_lower for kw in ["lipstick", "beauty", "makeup", "cosmetic"]):
        category_names = beauty_names
    elif any(kw in q_lower for kw in ["home", "lamp", "furniture", "decor"]):
        category_names = home_names
    elif any(kw in q_lower for kw in ["appliance", "refrigerator", "washing", "tv"]):
        category_names = appliances_names
    elif any(kw in q_lower for kw in ["toy", "baby", "teddy", "plush"]):
        category_names = toys_names
    elif any(kw in q_lower for kw in ["food", "health", "jar", "bottle", "grocery", "groceries"]):
        category_names = food_names
    elif any(kw in q_lower for kw in ["fashion", "shirt", "tshirt", "dress", "jeans"]):
        category_names = fashion_names
    elif any(kw in q_lower for kw in ["grocery", "food", "snacks", "groceries"]):
        category_names = grocery_names
    elif any(kw in q_lower for kw in ["electronics", "electronic", "device", "gadget"]):
        category_names = electronics_names

    for plat_idx, plat in enumerate(platforms):
        for i in range(2):  # 2 products per platform
            price = random.randint(1000, 100000)
            link = plat["link_base"] + q
            if category_names:
                name = category_names[plat_idx * 2 + i]
            else:
                name = f"{q.capitalize()} Model {i+1}"
            # Use exact product image if available, else fallback to related Picsum
            image = product_images.get(name, f"https://picsum.photos/400/400?random={random.randint(1,10000)}")
            specs = [
                "8 GB RAM | 128 GB ROM",
                "Snapdragon 7s Gen 4 | Octa Core Processor | 2.7 GHz Clock Speed",
                "50MP + 13MP Rear Camera",
                "32MP Front Camera",
                "6.8 inch Display",
                "7000 mAh Battery",
                "TurboPower 68W charger"
            ]
            features = [
                f"{plat['name']} Assured",
                "7-day brand support",
                "Cash on Delivery"
            ]
            product = {
                "name": name,
                "price": price,
                "platform": plat["name"],
                "image": image,
                "link": link,
                "specs": specs,
                "features": features
            }
            results.append(product)

    return jsonify({"query": q, "results": results})

@app.route('/<path:path>')
def static_files(path):
    try:
        return send_from_directory('.', path)
    except FileNotFoundError:
        return send_from_directory('.', 'index.html')

if __name__ == '__main__':
    app.run(debug=True)
