# 🚀 Arcade Dodge (街機躲避大作戰)

一個復古霓虹街機風格的彈幕躲避與戰機射擊網頁遊戲。採用 React 19 + TypeScript + Tailwind CSS + HTML5 Canvas + Web Audio API 純代碼程序化音效合成打造，無任何外部重型音訊或素材依賴，具備完整的離線運行與極速載入能力。

---

## ✨ 遊戲特色

- 👾 **巨大 BOSS 戰 (MK-I Cyber Goliath)**：分數達標即刻降臨，擁有專屬警報、多階段彈幕攻勢（5向散射、360度環形脈衝、高速鎖定狙擊）。
- ⚡ **擦彈連擊系統 (Graze Combo)**：以毫釐之差擦過障礙或彈幕觸發擦彈，連續維持最高可達 **10x 全局得分倍數**！
- 💣 **EMP 必殺大招 (Ultimate Bomb)**：瞬間引發環狀衝擊波，清空全屏障礙與敵方彈幕，並對 Boss 造成毀滅性重創。
- 🛡️ **能量晶體與護盾 (Energy Shield)**：拾取能量晶體可獲得額外得分並抵擋一次致命撞擊。
- 🔊 **純程序化 8-Bit Web Audio 音效**：內建 Procedural 8-bit 合成器，提供復古射擊、爆炸、警報、擦彈音效與背景節奏（支援靜音與 BGM 開關）。
- 📺 **CRT 復古掃描線濾鏡**：可切換的街機映像管掃描線視覺體驗。
- 📱 **跨裝置支援**：完美支援電腦鍵盤、滑鼠以及手機/平板觸控拖曳操作。

---

## 🎮 操作指南

| 操作 | 鍵盤 | 滑鼠 / 觸控螢幕 |
| :--- | :--- | :--- |
| **移動戰機** | `W` `A` `S` `D` 或 `↑` `↓` `←` `→` 方向鍵 | 在畫面上按住並直接拖曳戰機 |
| **EMP 大招** | `空白鍵 (Space)` | 點擊右下角 EMP 懸浮按鈕或頂部 EMP 圖示 |
| **暫停 / 繼續** | `P` 鍵 | 點擊頂部狀態列的暫停按鈕 |
| **重新開始** | 結束畫面按 `Enter` 或 `Space` | 點擊畫面上的「RETRY」按鈕 |
| **射擊** | 自動連續發射雙聯裝離子炮 | 自動連續發射雙聯裝離子炮 |

---

## 🚀 GitHub 部署與發布指南 (GitHub Pages)

專案已內建適配 GitHub Pages 的相對路徑設定（`base: './'`），並附帶自動化部署腳本。

### 方式一：GitHub Actions 自動部署（最推薦，完全自動化）

專案已內建 `.github/workflows/deploy.yml` 部署流程：

1. **建立 GitHub 儲存庫**：
   在 GitHub 上新建一個 Repository（例如名為 `arcade-dodge`）。

2. **推送代碼到 GitHub**：
   ```bash
   git init
   git add .
   git commit -m "feat: initial commit for Arcade Dodge"
   git branch -M main
   git remote add origin https://github.com/<你的帳號>/<你的儲存庫名稱>.git
   git push -u origin main
   ```

3. **啟用 GitHub Pages**：
   - 進入你的 GitHub 儲存庫頁面。
   - 點擊上方 **Settings**（設定）分頁。
   - 在左側選單點擊 **Pages**。
   - 在 **Build and deployment** 下方的 **Source** 下拉選單中，選擇 **GitHub Actions**。

4. **完成上線**：
   - GitHub Actions 會自動啟動編譯與發布。
   - 幾十秒後，頁面上方即會顯示你的專屬遊戲網址（例如：`https://<你的帳號>.github.io/<你的儲存庫名稱>/`）。

---

### 方式二：本地編譯後手動部署

如果你希望自行打包發布：

1. **編譯打包專案**：
   ```bash
   npm run build
   ```
   打包完成後的靜態檔案將輸出在 `dist/` 資料夾內。

2. **使用 gh-pages 快速推送**（可選）：
   ```bash
   npx gh-pages -d dist
   ```

---

## 💻 本地運行與開發

1. **安裝依賴套件**：
   ```bash
   npm install
   ```

2. **啟動本機開發伺服器**：
   ```bash
   npm run dev
   ```
   瀏覽器開啟 `http://localhost:3000` 即可進行即時遊玩與除錯。

3. **檢查程式碼與語法**：
   ```bash
   npm run lint
   ```

4. **生產環境打包**：
   ```bash
   npm run build
   ```

---

## 🛠️ 技術棧

- **框架**：React 19, TypeScript
- **建置工具**：Vite 6
- **樣式**：Tailwind CSS
- **圖示庫**：Lucide React
- **圖形渲染**：HTML5 Canvas 2D API (雙重緩衝、微粒粒子系統、平滑震屏)
- **音訊引擎**：Web Audio API (Procedural Oscillator & Gain Envelopes)
