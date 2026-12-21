# Frontier フロントエンド

社員情報管理システムの画面。Next.js(App Router)+ TypeScript + Tailwind CSS。

## 動かす

Node.js 20.9 以上と、起動済みのバックエンド(既定は `http://localhost:8081`)が必要。

```bash
npm ci
npm run dev
```

http://localhost:3000 を開く。バックエンドの場所が違うときだけ `.env.example` を `.env.local` にコピーして `BACKEND_ORIGIN` を変える。

| コマンド | 内容 |
| --- | --- |
| `npm run dev` | 開発サーバー |
| `npm run build` / `npm start` | 本番ビルドと起動 |
| `npm run lint` | ESLint |
| `npx tsc --noEmit` | 型チェック |

## 画面

| URL | 画面 |
| --- | --- |
| `/login` `/signup` | ログイン、アカウント作成 |
| `/employees` | 社員検索。条件は URL に入る |
| `/employees/[id]` | 社員詳細。一覧などから開くと右のパネル、URL を直接開くと1ページで出る |
| `/floor-map` | フロアマップ。`?site=&floor=&seat=` で座席を指定できる |
| `/thanks` | サンクスメッセージ。`?to=社員ID` で宛先を指定できる |
| `/requests` | 基本情報変更申請。管理者は審査もできる |
| `/profile` | マイページ、パスワード変更 |
| `/admin` | 社員情報管理(管理者のみ)。追加、編集、退職、CSV取込・出力 |

## 構成

| 場所 | 役割 |
| --- | --- |
| `app/` | ルート。`(auth)` はログイン前、`(app)` はログイン後 |
| `components/ui/` | 見た目だけの部品。API を呼ばない |
| `components/layout/` | ヘッダーとメニュー |
| `components/features/` | 画面ごとの機能 |
| `hooks/` | データ取得、フォーム、送信 |
| `lib/` | API 通信、ログイン状態、入力チェック、書式 |
| `types/api.ts` | API の型。API設計仕様書と揃える |

## 決めごと

- ブラウザは `/api/v1/*` を呼び、Next がバックエンドの `/v1/*` へ中継する(`next.config.ts`)。
- API は必ず `lib/api.ts` を通す。トークンの付与と再発行をここで行う。
- トークンは API設計仕様書どおり `sessionStorage` に置く。タブを閉じるとログアウトになる。
- フォームの項目名は API の項目名に合わせる。422 の `details` がそのまま該当の欄に出る。
- 色と文字は `app/globals.css` のトークンを使う。
