# 🧾 Invoice Generator — Multi Template

Ek pura **client-side** (no backend, no build step) Invoice Generator jo direct browser mein chalta hai. Plain **HTML + CSS + JavaScript** se bana hai — koi npm install, koi framework, koi server nahi chahiye.

## ✨ Features

- **4 Invoice Templates** — Modern, Classic, Minimal, Corporate (ek click mein switch)
- **5 Accent Colors** — Teal, Blue, Red, Gold, Slate
- **Logo Upload** — apna business logo daalo (sirf browser mein store hota hai)
- **Multi-currency** — ₹ INR, $ USD, € EUR, £ GBP, AED
- **Dynamic Line Items** — jitne chahe items add/remove karo, amount auto-calculate
- **Tax (GST %) aur Discount (%)** — auto totals
- **Auto Invoice Number Generator**
- **Save / Load Draft** — localStorage mein save hota hai (browser refresh karne par bhi data safe)
- **Download / Print as PDF** — ek click mein browser ke print dialog se "Save as PDF"
- **Fully Responsive** — mobile/tablet/desktop sab par chalta hai
- **100% Offline** — internet ke bina bhi chalta hai (sirf fonts CDN se, wo bhi optional)

## 📁 Files

```
invoice-generator/
├── index.html      → Page structure (form + live preview)
├── style.css        → Saara styling + 4 templates
├── script.js        → Saara logic (calculations, save/load, PDF)
└── README.md        → Yeh file
```

## 🚀 Kaise Chalayein (Run Locally)

Koi installation ki zaroorat nahi hai — bas:

1. Is folder ko download/clone karo
2. `index.html` file ko seedha **double-click** karke browser mein khol do

Bas! App turant chal jayega.

Agar aap local server chalana chahte ho (optional, kuch browsers file:// URLs par strict hote hain):

```bash
# Python se
python3 -m http.server 8000
# fir browser mein kholo: http://localhost:8000

# ya Node se (npx)
npx serve .
```

## 📤 GitHub Par Kaise Upload Karein

1. GitHub par ek naya repository banao (e.g. `invoice-generator`)
2. Apne local terminal mein:

```bash
cd invoice-generator
git init
git add .
git commit -m "Initial commit: Multi-template invoice generator"
git branch -M main
git remote add origin https://github.com/<your-username>/invoice-generator.git
git push -u origin main
```

## 🌐 Free Hosting — GitHub Pages (Live Link Ke Liye)

Agar aap chahte ho ki koi bhi link kholke seedha use kar sake (bina download kiye):

1. Repo ke **Settings → Pages** mein jao
2. **Source** mein `main` branch aur `/ (root)` select karo → **Save**
3. Kuch minute baad aapka app is URL par live ho jayega:
   ```
   https://<your-username>.github.io/invoice-generator/
   ```

## 🔒 Privacy / Data

Sab data (company details, client details, logo, items) sirf **aapke browser ke localStorage** mein save hota hai. Koi server, koi database, koi API call nahi hota — isliye ye tool bilkul safe aur private hai, aur GitHub Pages jaise free static host par bhi bina kisi backend ke perfectly chal jayega.

## 🛠️ Customize Karna Ho To

- **Naya template add karna ho:** `style.css` mein `.template-modern`, `.template-classic` jaisa ek naya `.template-yourname` class banao, aur `index.html` ke `templateTabs` mein ek naya button add karo (`data-template="yourname"`)
- **Naya accent color add karna ho:** `index.html` ke `color-row` mein ek naya `<button class="swatch" data-color="#HEXCODE">` add kar do
- **Fonts change karne ho:** `index.html` ke `<head>` mein Google Fonts link change karo, aur `style.css` ke `:root` mein `--font-display`, `--font-body`, `--font-mono` variables update karo

## 📄 License

Yeh project MIT License ke under hai — free to use, modify, aur distribute karo, personal ya commercial dono use ke liye.

---

Made with care for indie founders, freelancers, aur small businesses jo apna khud ka simple invoicing tool chahte hain. 🚀
