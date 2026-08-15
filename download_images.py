import os
import urllib.request

# Directory where images are saved
media_products_dir = os.path.join('backend', 'media', 'products')
os.makedirs(media_products_dir, exist_ok=True)

# List of photos to download
images_to_download = {
    "shahi_jaljira.jpg": "https://images.unsplash.com/photo-1546173159-315724a31696?auto=format&fit=crop&q=80&w=400",
    "mango_lassi.jpg": "https://images.unsplash.com/photo-1553530666-ba11a7da3888?auto=format&fit=crop&q=80&w=400",
    "kesar_pista.jpg": "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&q=80&w=400",
    "rajbhog.jpg": "https://images.unsplash.com/photo-1563805042-7684c019e1cb?auto=format&fit=crop&q=80&w=400",
    "chocolate_brownie_shake.jpg": "https://images.unsplash.com/photo-1572490122747-3968b75cc699?auto=format&fit=crop&q=80&w=400",
    "rose_badam_shake.jpg": "https://images.unsplash.com/photo-1579954115545-a95591f28bfc?auto=format&fit=crop&q=80&w=400",
    "blue_lagoon.jpg": "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&q=80&w=400",
    "virgin_mojito.jpg": "https://images.unsplash.com/photo-1551024709-8f23befc6f87?auto=format&fit=crop&q=80&w=400",
    "chocolate_lava_sundae.jpg": "https://images.unsplash.com/photo-1587314168485-3236d6710814?auto=format&fit=crop&q=80&w=400",
    "dry_fruit_carnival.jpg": "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&q=80&w=400",
    "monsoon_delight.jpg": "https://images.unsplash.com/photo-1560008511-11c63416e52d?auto=format&fit=crop&q=80&w=400",
    "triple_chocolate_combo.jpg": "https://images.unsplash.com/photo-1600718374662-0483d2b9da44?auto=format&fit=crop&q=80&w=400"
}

headers = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/58.0.3029.110 Safari/537.3'
}

print("Starting to download high-quality images...")

for filename, url in images_to_download.items():
    filepath = os.path.join(media_products_dir, filename)
    print(f"Downloading {filename} from {url}...")
    try:
        req = urllib.request.Request(url, headers=headers)
        with urllib.request.urlopen(req) as response:
            with open(filepath, 'wb') as out_file:
                out_file.write(response.read())
        print(f"Successfully saved to {filepath}")
    except Exception as e:
        print(f"Error downloading {filename}: {e}")

print("Image downloading task completed.")
