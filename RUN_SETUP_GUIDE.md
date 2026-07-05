# Huong dan setup, chay va deploy Petzy Adoption Web

Tai lieu nay gom cac lenh can dung de setup va run source tren Windows. Cach khuyen nghi khi chay local la dung Docker Compose.

## 1. Yeu cau can co

- Docker Desktop da cai va Docker Engine dang chay.
- WSL2/Ubuntu da cai neu Docker Desktop yeu cau.
- Node.js/Python local chi can khi chay thu cong, khong bat buoc neu dung Docker.

Kiem tra Docker:

```powershell
docker info
docker compose version
```

Neu `docker info` bao Docker Desktop chua start, mo Docker Desktop va doi den khi hien `Engine running`.

## 2. Chay app bang Docker Compose

Mo PowerShell tai thu muc project:

```powershell
cd C:\Users\ASUS\Downloads\petzy-adoption-web
```

Build va chay tat ca service:

```powershell
docker compose up --build
```

Neu muon chay nen:

```powershell
docker compose up --build -d
```

Sau khi chay thanh cong, mo:

```text
Frontend: http://localhost:5173
Backend API: http://localhost:3000/api
Swagger API Docs: http://localhost:3000/api-docs
MongoDB: localhost:27017
```

Neu muon mo Swagger bang IP may trong cung mang LAN:

```text
http://<IP-may-ban>:3000/api-docs
```

## 3. Seed du lieu mau

Neu trang frontend hien trong hoac chua co pet/admin, mo terminal moi va chay:

```powershell
cd C:\Users\ASUS\Downloads\petzy-adoption-web
docker compose exec backend npm run seed
```

Tai khoan admin mau:

```text
Email: admin@example.com
Password: Admin1234!
```

## 4. Dung app

Neu dang chay foreground bang `docker compose up --build`, bam:

```text
Ctrl + C
```

Sau do co the tat container:

```powershell
docker compose down
```

Neu dang chay nen bang `-d`, tat bang:

```powershell
docker compose down
```

## 5. Chay lai sau khi sua code backend/frontend

Neu sua backend, Swagger, Dockerfile hoac package:

```powershell
docker compose up --build
```

Neu chi muon restart nhanh container:

```powershell
docker compose restart
```

Xem log:

```powershell
docker compose logs -f
```

Xem log rieng backend/frontend:

```powershell
docker compose logs -f backend
docker compose logs -f frontend
```

## 6. Dung Swagger API Docs

Mo:

```text
http://localhost:3000/api-docs
```

Dang nhap bang API `/auth/login` de lay token. Sau do bam nut `Authorize` trong Swagger va dan token theo dang:

```text
Bearer <token>
```

Vi Swagger server dang dung `/api`, neu sau nay deploy len domain rieng thi mo:

```text
https://domain-cua-ban/api-docs
```

Swagger se tu goi API theo host hien tai, khong phu thuoc `localhost`.

## 7. Deploy frontend len Vercel

Source frontend da duoc cau hinh de deploy len Vercel bang bien moi truong `VITE_API_BASE_URL`. Bien nay la domain backend public, khong phai domain frontend.

Vi du:

```text
VITE_API_BASE_URL=https://petzy-backend.onrender.com
```

Tren Vercel, tao project moi tu GitHub repo va cau hinh:

```text
Framework Preset: Vite
Root Directory: frontend
Build Command: npm run build
Output Directory: dist
Install Command: npm install
```

Them Environment Variable trong Vercel:

```text
Name: VITE_API_BASE_URL
Value: https://domain-backend-cua-ban
Environment: Production, Preview, Development
```

Sau do bam Deploy. Khi deploy xong, frontend se goi API theo dang:

```text
https://domain-backend-cua-ban/api/...
```

File `frontend/vercel.json` da them rewrite ve `index.html`, giup cac route React nhu `/login`, `/admin`, `/pets/:id` khong bi loi 404 khi refresh trang tren Vercel.

Luu y quan trong:

- Vercel phu hop de host frontend Vite/React.
- Backend Express + MongoDB + upload file khong nen chay truc tiep tren Vercel theo cach hien tai. Nen deploy backend len Render, Railway, Fly.io hoac VPS.
- Sau khi co domain backend public, cap nhat `VITE_API_BASE_URL` tren Vercel roi redeploy frontend.

Test build frontend local:

```powershell
cd C:\Users\ASUS\Downloads\petzy-adoption-web\frontend
npm install
npm run build
```

Neu build thanh cong se tao thu muc:

```text
frontend/dist
```

## 8. Setup Python virtual environment local

Phan nay chi can neu chay AI service thu cong, khong bat buoc khi dung Docker.

Tao lai `.venv`:

```powershell
cd C:\Users\ASUS\Downloads\petzy-adoption-web
Remove-Item -Recurse -Force .venv
python -m venv .venv
.\.venv\Scripts\Activate.ps1
```

Neu PowerShell chan script:

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
.\.venv\Scripts\Activate.ps1
```

Cai Python packages:

```powershell
pip install flask flask-cors pymongo python-dotenv pandas scikit-learn
```

## 9. Chay thu cong khong dung Docker

Khong khuyen nghi cho source hien tai, vi can cai MongoDB local va can dong bo port. Chi dung cach nay neu ban khong dung Docker.

Can co MongoDB local dang chay tai:

```text
mongodb://localhost:27017
```

Tao file `backend/.env`:

```env
PORT=3000
MONGO_URI=mongodb://localhost:27017/pet_adoption_db
NODE_ENV=development
JWT_SECRET=your_secret_key
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_email_app_password
GMAIL_USER=your_email@gmail.com
GMAIL_PASS=your_gmail_app_password
```

Chay backend:

```powershell
cd C:\Users\ASUS\Downloads\petzy-adoption-web\backend
npm install
npm start
```

Chay frontend trong terminal khac:

```powershell
cd C:\Users\ASUS\Downloads\petzy-adoption-web\frontend
npm install
npm run dev
```

Neu backend local khong chay o port `3000`, tao file `frontend/.env.local`:

```env
VITE_API_BASE_URL=http://localhost:3000
VITE_API_PROXY_TARGET=http://localhost:3000
```

Mo:

```text
http://localhost:5173
```

## 10. Loi thuong gap

### Docker Desktop is unable to start

Chay:

```powershell
wsl --shutdown
```

Sau do mo lai Docker Desktop, doi Engine running, roi chay lai:

```powershell
docker compose up --build
```

### `docker` could not be found in WSL

Chay Docker trong PowerShell Windows thay vi Ubuntu WSL:

```powershell
cd C:\Users\ASUS\Downloads\petzy-adoption-web
docker compose up --build
```

Hoac vao Docker Desktop > Settings > Resources > WSL Integration, bat Ubuntu, bam Apply & Restart.

### PowerShell bao loi dau `&`

Khong dan hai lenh dinh lien nhau. Chay rieng tung lenh:

```powershell
cd C:\Users\ASUS\Downloads\petzy-adoption-web
docker compose up --build
```

### Frontend build co canh bao Node version

Vite 7 can Node `20.19+` hoac `22.12+`. Neu chay local, nen update Node. Neu chay Docker thi frontend container dung image Node rieng.

### Frontend build bao chunk lon hon 500 kB

Day la warning toi uu hieu nang, khong lam build fail. Neu can toi uu sau nay, co the tach code bang `dynamic import()` hoac cau hinh `manualChunks`.

### Build bao `../assets/BG.png` khong resolve tai build time

Day la warning asset path. Build van thanh cong, nhung nen kiem tra lai trang login sau khi deploy. Neu anh nen khong hien, can chuyen asset vao `frontend/public` hoac import anh truc tiep trong component.

### AI warning `InconsistentVersionWarning`

Day la canh bao model scikit-learn duoc train bang version khac voi version dang load. App van chay local duoc, nhung neu can on dinh production thi nen train/export model lai cung version scikit-learn trong Docker.

## 11. Ghi chu bao mat

File `.env` co the chua secret that nhu Cloudinary, Google OAuth, Gmail app password. Khong commit hoac public cac secret nay. Neu da lo tren repo public, can rotate/doi lai secret.
