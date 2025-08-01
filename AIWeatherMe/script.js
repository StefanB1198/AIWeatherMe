
const form = document.getElementById('uploadForm');
const resultDiv = document.getElementById('result');
const imageLink = document.getElementById('imageLink');
const finalImage = document.getElementById('finalImage');
const loader = document.getElementById('loader');
const captionContainer = document.getElementById('captionContainer');
const instagramForm = document.getElementById('instagramForm');

let finalImageURL = "";    
let generatedCaption = ""; 

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const formData = new FormData(form);

  console.log("🔵 Trimit imaginea la workflow-ul n8n...");
  loader.style.display = 'flex';

  try {
    const response = await fetch('http://localhost:5678/webhook/upload-selfie', {
      method: 'POST',
      body: formData
    });

    const data = await response.json();
    loader.style.display = 'none';

    console.log("✅ Răspuns n8n primit:", data);

    if (data.final_image && data.final_image !== 'not ready') {
      finalImageURL = data.final_image;
      generatedCaption = data.caption || "";

      imageLink.href = finalImageURL;
      finalImage.src = finalImageURL;
      captionContainer.innerText = generatedCaption;
      resultDiv.classList.remove('hidden');

      instagramForm.style.display = 'block';
    } else {
      alert('Imaginea nu este gata încă. Încearcă din nou.');
    }
  } catch (err) {
    loader.style.display = 'none';
    alert("❌ Eroare la trimiterea imaginii către workflow.");
    console.error("🔴 Eroare n8n:", err);
  }
});

document.addEventListener("DOMContentLoaded", () => {
  console.log("✅ DOM încărcat, atașez evenimentul pentru butonul Instagram...");

  const postBtn = document.getElementById('postToInstagramBtn');

  if (postBtn) {
    postBtn.addEventListener('click', async () => {
      console.log("🔵 Buton 'Postează pe Instagram' apăsat!");

      const username = document.getElementById('instaUsername').value;
      const password = document.getElementById('instaPassword').value;

      if (!username || !password) {
        alert("⚠️ Completează username și parola.");
        return;
      }

      const cleanImageUrl = finalImageURL.trim();

      const formData = new FormData();
      formData.append("username", username);
      formData.append("password", password);
      formData.append("caption", generatedCaption);
      formData.append("image_url", cleanImageUrl);

      loader.style.display = 'flex';
      console.log("🔵 Trimit datele la backend Flask (postare Instagram)...");

      try {
        const response = await fetch("http://localhost:5000/post-instagram", {
          method: "POST",
          body: formData
        });

        const textResponse = await response.text();
        console.log("📥 Răspuns server brut:", textResponse);

        let result;
        try {
          result = JSON.parse(textResponse);
        } catch {
          result = { status: "success" };
        }

        loader.style.display = 'none';

        if (result.status === "success") {
          alert("✅ Imaginea și captionul au fost postate cu succes pe Instagram!");
        } else {
          alert("⚠️ A apărut o problemă: " + result.status);
        }

      } catch (err) {
        loader.style.display = 'none';
        console.warn("⚠️ Procesul durează sau conexiunea a fost întreruptă, dar postarea poate fi în desfășurare.");
        alert("ℹ️ Cererea a fost trimisă, procesarea durează câteva secunde...");
      }
    });
  } else {
    console.error("🔴 Butonul 'Postează pe Instagram' NU a fost găsit în DOM!");
  }
});
