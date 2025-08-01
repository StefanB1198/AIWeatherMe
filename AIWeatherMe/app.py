
from flask import Flask, request, jsonify
from flask_cors import CORS
from instagrapi import Client
import requests
import os
import time


app = Flask(__name__)
CORS(app)

@app.route('/post-instagram', methods=['POST'])
def post_instagram():
    print("📥 [INFO] Cerere primită pe /post-instagram")

    username = request.form.get('username')
    password = request.form.get('password')
    caption = request.form.get('caption', '')
    image_url = request.form.get('image_url')

    print(f"🔹 Date primite:\n   - Username: {username}\n   - Caption: {caption}\n   - Image URL: {image_url}")

    temp_path = "temp_image.jpg"

    try:
        print("⏳ Pas 1: Descărcare imagine...")
        response = requests.get(image_url.strip(), timeout=15)
        response.raise_for_status()
        with open(temp_path, "wb") as handler:
            handler.write(response.content)
        print("✅ Imagine descărcată cu succes.")

        print("⏳ Pas 2: Autentificare pe Instagram...")
        cl = Client()
        cl.login(username, password)
        print("✅ Autentificare reușită.")

        print("⏳ Pas 3: Încărcare imagine...")
        time.sleep(1)
        cl.photo_upload(temp_path, caption)
        print("✅ Postare reușită!")

        return jsonify({"status": "success"})
    except requests.RequestException as e:
        print(f"❌ Eroare descărcare imagine: {str(e)}")
        return jsonify({"status": f"Eroare descărcare imagine: {str(e)}"})
    except Exception as e:
        print(f"❌ Eroare backend: {str(e)}")
        return jsonify({"status": f"Eroare backend: {str(e)}"})
    finally:
        if os.path.exists(temp_path):
            os.remove(temp_path)
            print("🧹 Fișierul temporar a fost șters.")

if __name__ == "__main__":
    print("🚀 Server Flask pornit pe http://0.0.0.0:5000")
    app.run(host="0.0.0.0", port=5000)
